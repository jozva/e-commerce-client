import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { ArrowLeftIcon, UserGroupIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const EventBookings = () => {
  const { id } = useParams();
  const [bookings, setBookings] = useState([]);
  const [event, setEvent] = useState(null); 
  const [loading, setLoading] = useState(true);

  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const orderRes = await axios.get(`https://e-commerce-server-47a7.onrender.com/api/orders/event/${id}`);
        setBookings(orderRes.data);

        const eventRes = await axios.get(`https://e-commerce-server-47a7.onrender.com/api/events/${id}`);
        setEvent(eventRes.data);

        calculateChartData(eventRes.data, orderRes.data);

        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const calculateChartData = (eventData, bookingsData) => {
    const totalSold = bookingsData.reduce((acc, curr) => acc + curr.quantity, 0);

    const totalRemaining = eventData.ticketTypes.reduce((acc, curr) => acc + curr.seats, 0);

    setChartData([
      { name: 'Booked Seats', value: totalSold },
      { name: 'Available Seats', value: totalRemaining }
    ]);
  };

  const COLORS = ['#4F46E5', '#E5E7EB']; 

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <div className="flex items-center mb-8">
          <Link to="/organizer-panel" className="mr-4 p-2 bg-white rounded-full shadow hover:bg-gray-100 transition">
            <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Event Analytics</h1>
            <p className="text-gray-500 text-sm">Overview for: <span className="font-bold text-primary">{event?.title}</span></p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">Loading Analytics...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            <div className="lg:col-span-1 space-y-6">
              
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">Seat Occupancy</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                <div className="text-center mt-4">
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold text-green-600">
                    ₹{bookings.reduce((acc, curr) => acc + curr.totalPrice, 0)}
                  </p>
                </div>
              </div>

            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 bg-indigo-50 flex justify-between items-center">
                  <div className="flex items-center">
                    <UserGroupIcon className="h-5 w-5 text-indigo-600 mr-2" />
                    <span className="font-bold text-indigo-900">Attendee List ({bookings.length})</span>
                  </div>
                </div>

                {bookings.length === 0 ? (
                  <div className="p-10 text-center text-gray-500">
                    No tickets booked yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">User</th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Ticket</th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Qty</th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Paid</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {bookings.map((order) => (
                          <tr key={order._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                              {order.user?.name || 'Guest'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {order.user?.email || '-'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                {order.ticketName}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">
                              {order.quantity}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-bold">
                              ₹{order.totalPrice}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default EventBookings;