import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { CalendarIcon, MapPinIcon, TicketIcon } from '@heroicons/react/24/outline';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    const fetchOrders = async () => {
      if (!userInfo) return;

      try {
        const response = await axios.get(`https://e-commerce-server-47a7.onrender.com/api/orders/myorders/${userInfo._id}`);
        setOrders(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching orders:", error);
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (!userInfo) {
    return <div className="text-center mt-20 text-red-500">Please Login to view tickets</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Tickets</h1>

        {loading ? (
          <div className="text-center text-gray-500">Loading your tickets...</div>
        ) : orders.length === 0 ? (
          <div className="text-center bg-white p-10 rounded-lg shadow-sm">
            <TicketIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">You haven't booked any tickets yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition">
                <div className="md:flex">
                  <div className="md:flex-shrink-0">
                    <img 
                      className="h-48 w-full md:w-48 object-cover" 
                      src={order.event?.image || "https://via.placeholder.com/150"} 
                      alt={order.event?.title} 
                    />
                  </div>
                  
                  <div className="p-6 w-full">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="uppercase tracking-wide text-sm text-primary font-bold">
                          {order.status}
                        </div>
                        <h2 className="block mt-1 text-xl leading-tight font-bold text-black">
                          {order.event?.title}
                        </h2>
                      </div>
                      <div className="bg-gray-100 px-3 py-1 rounded text-sm font-semibold text-gray-700">
                        Qty: {order.quantity}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-4 text-gray-500 text-sm">
                      <div className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        {order.event?.date} | {order.event?.time}
                      </div>
                      <div className="flex items-center">
                        <MapPinIcon className="h-4 w-4 mr-1" />
                        {order.event?.location}
                      </div>
                    </div>

                    <hr className="my-4 border-gray-100"/>

                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-gray-500 text-sm">Ticket Type:</span>
                        <span className="ml-2 font-medium text-gray-900">{order.ticketName}</span>
                      </div>
                      <div className="text-lg font-bold text-primary">
                        Paid: ₹{order.totalPrice}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;