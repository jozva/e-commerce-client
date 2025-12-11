import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import { 
  TicketIcon, 
  ClockIcon, 
  XCircleIcon, 
  CalendarIcon, 
  MapPinIcon, 
  CurrencyRupeeIcon,
  Squares2X2Icon,
  QrCodeIcon
} from '@heroicons/react/24/outline';

const MyTickets = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('confirmed'); 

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

  const filteredOrders = orders.filter(order => order.status === activeTab);

  if (!userInfo) {
    return <div className="text-center mt-20">Please Login to view tickets.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1 w-full h-[calc(100vh-4rem)] overflow-hidden">
        
        <aside className="w-1/4 bg-white border-r border-gray-200 hidden md:block overflow-y-auto">
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 px-2">My Bookings</h2>
            
            <nav className="space-y-3">
              <SidebarItem 
                icon={<TicketIcon className="h-6 w-6" />} 
                label="Confirmed Tickets" 
                count={orders.filter(o => o.status === 'confirmed').length}
                isActive={activeTab === 'confirmed'}
                onClick={() => setActiveTab('confirmed')}
                activeColor="text-green-700 bg-green-50 border-green-200"
              />
              
              <SidebarItem 
                icon={<ClockIcon className="h-6 w-6" />} 
                label="Pending Requests" 
                count={orders.filter(o => o.status === 'pending_approval').length}
                isActive={activeTab === 'pending_approval'}
                onClick={() => setActiveTab('pending_approval')}
                activeColor="text-yellow-700 bg-yellow-50 border-yellow-200"
              />

              <SidebarItem 
                icon={<XCircleIcon className="h-6 w-6" />} 
                label="Rejected / Cancelled" 
                count={orders.filter(o => ['rejected', 'cancelled'].includes(o.status)).length}
                isActive={activeTab === 'rejected'} 
                onClick={() => setActiveTab('rejected')}
                activeColor="text-red-700 bg-red-50 border-red-200"
              />
            </nav>
          </div>
        </aside>

        <main className="w-3/4 flex-1 p-8 bg-gray-50 overflow-y-auto">
          
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 capitalize">
              {activeTab === 'confirmed' ? 'My Tickets' : 
               activeTab === 'pending_approval' ? 'Waiting for Approval' : 'Rejected Requests'}
            </h1>
            <span className="text-gray-500 font-medium">Showing {filteredOrders.length} bookings</span>
          </div>

          {loading ? (
            <div className="text-center py-20 text-lg text-gray-500">Loading your tickets...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-96 bg-white rounded-xl border-2 border-dashed border-gray-300">
              <Squares2X2Icon className="h-16 w-16 text-gray-300 mb-4" />
              <p className="text-xl text-gray-500 font-medium">No tickets found in this category.</p>
              <Link to="/" className="mt-4 text-indigo-600 font-bold hover:underline">Browse Events</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {filteredOrders.map((order) => (
                <TicketCard key={order._id} order={order} />
              ))}
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

const SidebarItem = ({ icon, label, count, isActive, onClick, activeColor }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-5 py-4 text-base font-medium rounded-xl transition-all duration-200 border ${
      isActive 
        ? `${activeColor} shadow-sm` 
        : 'text-gray-600 hover:bg-gray-100 border-transparent hover:border-gray-200'
    }`}
  >
    <div className="flex items-center">
      {icon}
      <span className="ml-3">{label}</span>
    </div>
    {count > 0 && (
      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isActive ? 'bg-white bg-opacity-60' : 'bg-gray-200 text-gray-700'}`}>
        {count}
      </span>
    )}
  </button>
);

const TicketCard = ({ order }) => {
  const event = order.event || {}; 

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition border border-gray-200 overflow-hidden flex flex-col md:flex-row h-auto md:h-56">
      
      <div className="w-full md:w-1/3 h-48 md:h-full bg-gray-200 relative">
        <img 
          src={event.image || 'https://via.placeholder.com/300x400'} 
          alt={event.title} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3">
           <span className={`px-2 py-1 text-xs font-bold uppercase rounded text-white shadow-sm ${
             order.status === 'confirmed' ? 'bg-green-600' :
             order.status === 'pending_approval' ? 'bg-yellow-500' : 'bg-red-500'
           }`}>
             {order.status.replace('_', ' ')}
           </span>
        </div>
      </div>

      <div className="w-full md:w-2/3 p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{event.title || 'Event Removed'}</h3>
          
          <div className="space-y-2 text-sm text-gray-600 mb-4">
            <div className="flex items-center">
              <CalendarIcon className="h-4 w-4 mr-2 text-gray-400" />
              {event.date} | {event.time}
            </div>
            <div className="flex items-center">
              <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
              {event.location}
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 flex justify-between items-center">
             <div>
               <p className="text-xs text-gray-500 uppercase font-bold">Ticket Type</p>
               <p className="text-sm font-semibold text-gray-800">{order.ticketName} <span className="text-xs text-gray-500">(x{order.quantity})</span></p>
             </div>
             <div className="text-right">
               <p className="text-xs text-gray-500 uppercase font-bold">Total</p>
               <p className="text-lg font-bold text-indigo-600 flex items-center">
                 <CurrencyRupeeIcon className="h-4 w-4 mr-1" />{order.totalPrice}
               </p>
             </div>
          </div>
        </div>

        <div className="mt-4 flex justify-between items-center pt-4 border-t border-gray-100">
           <span className="text-xs text-gray-400">Order ID: #{order._id.slice(-6)}</span>
           
           {order.status === 'confirmed' && (
             <button className="flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-bold">
               <QrCodeIcon className="h-5 w-5 mr-1" /> View QR Code
             </button>
           )}
           {order.status === 'pending_approval' && (
             <span className="text-xs text-yellow-600 font-bold bg-yellow-50 px-2 py-1 rounded">Awaiting Approval</span>
           )}
        </div>
      </div>
    </div>
  );
};

export default MyTickets;