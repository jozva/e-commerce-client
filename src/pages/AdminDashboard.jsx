import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import {CheckCircleIcon,XCircleIcon,EyeIcon,ChartBarIcon,XMarkIcon,UserGroupIcon,CurrencyRupeeIcon} from '@heroicons/react/24/outline';
import EventModal from './EventModal'; 
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const SEAT_COLORS = ['#4F46E5', '#F3F4F6']; 
  const EARNING_COLOR = ['#059669']; 

  const fetchData = async () => {
    try {
      const response = await axios.get('https://e-commerce-server-47a7.onrender.com/api/events/admin/all');
      setAllEvents(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo) fetchData();
  }, []);

  const handleStatusChange = async (eventId, newStatus) => {
    try {
      await axios.put(`https://e-commerce-server-47a7.onrender.com:8000/api/events/${eventId}/status`, { status: newStatus });
      alert(`Event ${newStatus} successfully!`);
      setIsViewModalOpen(false);
      fetchData(); 
    } catch (error) {
      alert("Error updating status");
    }
  };

  const openViewModal = (event) => {
    setSelectedEvent(event);
    setIsViewModalOpen(true);
  };

  const openStatsModal = (event) => {
    setSelectedEvent(event);
    setIsStatsModalOpen(true);
  };

  if (!userInfo || userInfo.role !== 'admin') {
     return <div className="text-center mt-20 text-red-500">Access Denied</div>;
  }

  
  const getSeatData = (event) => {
    if (!event) return [];
    const sold = event.ticketsSold || 0;
    const remaining = event.ticketTypes.reduce((acc, curr) => acc + curr.seats, 0);
    return [
      { name: 'Sold', value: sold },
      { name: 'Available', value: remaining }
    ];
  };

  const getEarningsData = () => {
    return [{ name: 'Revenue', value: 1 }]; 
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Event Name</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Organizer</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Actions</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Details</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {allEvents.map((event) => (
                <tr key={event._id}>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{event.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{event.organizer?.name || 'Unknown'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                      ${event.status === 'approved' ? 'bg-green-100 text-green-800' : 
                        event.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                      {event.status}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4 text-sm">
                    <div className="flex space-x-3">
                      <button onClick={() => openViewModal(event)} className="text-indigo-600 bg-indigo-50 p-2 rounded-full hover:bg-indigo-100" title="View Full Info">
                        <EyeIcon className="h-5 w-5" />
                      </button>

                      {event.status === 'pending' && (
                        <>
                          <button onClick={() => handleStatusChange(event._id, 'approved')} className="text-green-600 bg-green-50 p-2 rounded-full hover:bg-green-100">
                            <CheckCircleIcon className="h-5 w-5" />
                          </button>
                          <button onClick={() => handleStatusChange(event._id, 'rejected')} className="text-red-600 bg-red-50 p-2 rounded-full hover:bg-red-100">
                            <XCircleIcon className="h-5 w-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm">
                    <button 
                      onClick={() => openStatsModal(event)}
                      className="flex items-center text-gray-700 bg-gray-100 px-3 py-1.5 rounded-lg hover:bg-gray-200 transition text-xs font-bold border border-gray-300"
                    >
                      <ChartBarIcon className="h-4 w-4 mr-1 text-gray-600" />
                      Stats
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isViewModalOpen && (
        <EventModal 
          event={selectedEvent} 
          onClose={() => setIsViewModalOpen(false)} 
          onAction={handleStatusChange} 
        />
      )}

      {isStatsModalOpen && selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center  bg-opacity-60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl relative animate-fade-in p-8">
            
            <button onClick={() => setIsStatsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <XMarkIcon className="h-6 w-6" />
            </button>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">{selectedEvent.title}</h2>
              <p className="text-gray-500">Performance Analytics</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center justify-center">
                <h3 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center">
                  <UserGroupIcon className="h-4 w-4 mr-1" /> Seat Occupancy
                </h3>
                
                <div className="h-48 w-48 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getSeatData(selectedEvent)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                      >
                        {getSeatData(selectedEvent).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={SEAT_COLORS[index % SEAT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-2xl font-extrabold text-indigo-600">{selectedEvent.ticketsSold || 0}</span>
                    <span className="text-xs text-indigo-400 uppercase font-bold">Sold</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center justify-center">
                <h3 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center">
                  <CurrencyRupeeIcon className="h-4 w-4 mr-1" /> Total Revenue
                </h3>
                
                <div className="h-48 w-48 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getEarningsData()}
                        cx="50%"
                        cy="50%"
                        innerRadius={60} 
                        outerRadius={80}
                        dataKey="value"
                        stroke="none"
                      >
                         <Cell fill={EARNING_COLOR[0]} />
                      </Pie>
                      <Tooltip formatter={() => `₹${selectedEvent.totalRevenue || 0}`} />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-extrabold text-green-700">₹{selectedEvent.totalRevenue || 0}</span>
                    <span className="text-[10px] text-green-600 uppercase font-bold mt-1 bg-green-100 px-2 py-0.5 rounded-full">Earned</span>
                  </div>
                </div>
              </div>

            </div>
            
            <button onClick={() => setIsStatsModalOpen(false)} className="w-full mt-8 bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition">
              Close Analytics
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;