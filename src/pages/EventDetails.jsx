import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { CalendarIcon, MapPinIcon, UserIcon } from '@heroicons/react/24/outline';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  
  const [quantity, setQuantity] = useState(1);
  
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await axios.get(`https://e-commerce-server-47a7.onrender.com/api/events/${id}`);
        setEvent(response.data);
        if (response.data.ticketTypes?.length > 0) {
          setSelectedTicket(response.data.ticketTypes[0]);
        }
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const totalPrice = selectedTicket ? selectedTicket.price * quantity : 0;

   const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleQuantityChange = (e) => {
    let val = parseInt(e.target.value);
    
    if (isNaN(val) || val < 1) {
      setQuantity(1);
      return;
    }

    if (selectedTicket && val > selectedTicket.seats) {
      alert(`Only ${selectedTicket.seats} seats available!`);
      setQuantity(selectedTicket.seats);
    } else {
      setQuantity(val);
    }
  };

  const handlePayment = async () => {
    if (!userInfo) { alert("Please Login"); navigate('/login'); return; }
    if (!selectedTicket) { alert("Select Ticket"); return; }

    const res = await loadRazorpayScript();
    if (!res) { alert('Razorpay SDK failed'); return; }

    try {
      const orderRes = await axios.post('https://e-commerce-server-47a7.onrender.com/api/orders/payment/create', {
        amount: totalPrice,
        eventId: event._id,
        ticketName: selectedTicket.name,
        quantity: quantity
      });

      const { id: order_id, currency, amount } = orderRes.data;

      const options = {
        key: "rzp_test_RqB1UKbVDdVWax", 
        amount: amount.toString(),
        currency: currency,
        name: "EventMinds",
        description: `Booking for ${event.title}`,
        image: event.image,
        order_id: order_id, 
        handler: async function (response) {
          try {
            const verifyRes = await axios.post('https://e-commerce-server-47a7.onrender.com/api/orders/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              userId: userInfo._id,
              eventId: event._id,
              ticketName: selectedTicket.name,
              quantity: quantity,
              totalPrice: totalPrice
            });

            if (verifyRes.status === 201) {
              alert("Payment Successful! Ticket Booked.");
              navigate('/my-tickets');
            }
          } catch (err) {
            alert(`Verification Error: ${err.response?.data?.message}`);
          }
        },
        prefill: {
          name: userInfo.name,
          email: userInfo.email,
        },
        theme: {
          color: "#4F46E5",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      const serverMsg = error.response?.data?.message || "Payment Failed";
      alert(serverMsg);
    }
  };

  const handleRequest = async () => {
    if (!userInfo) { alert("Please Login"); navigate('/login'); return; }
    if (!selectedTicket) { alert("Select Ticket"); return; }

    try {
      await axios.post('https://e-commerce-server-47a7.onrender.com/api/orders/request', {
        userId: userInfo._id,
        eventId: event._id,
        ticketName: selectedTicket.name,
        quantity: quantity,
        totalPrice: totalPrice
      });
      alert("Request Sent to Organizer! Status: Pending Approval");
      navigate('/my-tickets');
    } catch (error) {
      alert(error.response?.data?.message || "Request Failed");
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  if (!event) return <div className="flex justify-center items-center h-screen">Event not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        <div className="relative rounded-3xl overflow-hidden shadow-2xl min-h-[600px]">
          <div 
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${event.image || 'https://via.placeholder.com/1920x1080'})` }}
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-[1px]"></div>
          </div>

          <div className="relative z-10 p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
              
              <div className="lg:col-span-2 text-white space-y-8">
                <span className="inline-block bg-indigo-500/20 border border-indigo-400 text-indigo-100 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {event.category}
                </span>

                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                  {event.title}
                </h1>
                
                <div className="flex flex-wrap gap-6 text-lg text-gray-200">
                  <div className="flex items-center"><CalendarIcon className="h-5 w-5 mr-2 text-indigo-400" />{event.date} | {event.time}</div>
                  <div className="flex items-center"><MapPinIcon className="h-5 w-5 mr-2 text-indigo-400" />{event.location}</div>
                  <div className="flex items-center"><UserIcon className="h-5 w-5 mr-2 text-indigo-400" />By {event.organizer?.name}</div>
                </div>

                <div className="border-t border-white/20 w-full"></div>

                <div>
                  <h2 className="text-xl font-bold mb-3 text-white">About the Event</h2>
                  <p className="text-gray-300 leading-relaxed whitespace-pre-line">{event.description}</p>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="bg-white/95 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-white/10 sticky top-24">
                   <h3 className="text-xl font-bold text-gray-900 mb-5">Select Tickets</h3>
                   
                   <div className="space-y-3 mb-6 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                     {event.ticketTypes.map((t, i) => (
                       <div 
                         key={i} 
                         onClick={() => { setSelectedTicket(t); setQuantity(1); }} 
                         className={`p-3 border-2 rounded-xl cursor-pointer transition-all flex justify-between items-center ${
                           selectedTicket?.name === t.name 
                           ? 'border-indigo-600 bg-indigo-50' 
                           : 'border-gray-200 hover:border-indigo-300'
                         }`}
                       >
                         <div>
                           <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                           <p className={`text-xs ${t.seats < 10 ? 'text-red-500 font-bold' : 'text-gray-500'}`}>
                             {t.seats === 0 ? 'SOLD OUT' : `${t.seats} seats left`}
                           </p>
                         </div>
                         <span className="font-bold text-indigo-600">₹{t.price}</span>
                       </div>
                     ))}
                   </div>
                   <div className="flex items-center justify-between mb-6 p-3 bg-gray-50 rounded-lg">
                     <span className="font-medium text-gray-700 text-sm">Quantity</span>
                     <div className="flex items-center bg-white border border-gray-200 rounded-md">
                      
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                        className="px-3 py-2 hover:bg-gray-100 font-bold text-lg text-gray-600 border-r border-gray-200"
                      >-</button>
                      
                      <input 
                        type="number"
                        min="1"
                        max={selectedTicket?.seats}
                        value={quantity}
                        onChange={handleQuantityChange}
                        className="w-16 text-center border-none focus:ring-0 p-1 text-gray-900 font-bold text-lg appearance-none bg-transparent"
                      />
                      
                      <button 
                        onClick={() => setQuantity(Math.min(selectedTicket?.seats || 1, quantity + 1))} 
                        className={`px-3 py-2 font-bold text-lg border-l border-gray-200 ${quantity >= selectedTicket?.seats ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-100'}`}
                        disabled={!selectedTicket || quantity >= selectedTicket.seats}
                      >+</button>
                     </div>
                   </div>

                   <div className="flex justify-between items-center font-bold text-lg mb-4 pt-4 border-t border-gray-100">
                     <span className="text-gray-900">Total</span>
                     <span className="text-indigo-600">₹{totalPrice}</span>
                   </div>

                   <div className="space-y-3">
                      <button 
                        onClick={handlePayment} 
                        disabled={!selectedTicket || selectedTicket.seats === 0}
                        className={`w-full py-3 rounded-xl font-bold text-lg transition-all shadow-lg 
                          ${(!selectedTicket || selectedTicket.seats === 0) 
                            ? 'bg-gray-400 cursor-not-allowed text-gray-200' 
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:-translate-y-0.5'}`}
                      >
                        {selectedTicket?.seats === 0 ? "Sold Out" : "Pay Now "}
                      </button>

                      <div className="flex items-center justify-center space-x-2">
                         <span className="h-px w-full bg-gray-300"></span>
                         <span className="text-xs text-gray-400 font-medium">OR</span>
                         <span className="h-px w-full bg-gray-300"></span>
                      </div>

                      <button 
                        onClick={handleRequest} 
                        disabled={!selectedTicket || selectedTicket.seats === 0}
                        className={`w-full py-3 rounded-xl font-bold text-lg border-2 transition-all
                          ${(!selectedTicket || selectedTicket.seats === 0) 
                            ? 'border-gray-300 text-gray-400 cursor-not-allowed' 
                            : 'bg-white text-indigo-600 border-indigo-600 hover:bg-indigo-50'}`}
                      >
                        Request Booking
                      </button>
                   </div>
                   
                   <div className="mt-4 flex justify-center items-center space-x-2 text-xs text-gray-400">
                      <span>Secured by Razorpay</span>
                   </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;