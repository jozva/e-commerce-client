import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { 
  CheckCircleIcon, 
  ClockIcon, 
  XCircleIcon,
  PlusIcon,
  CalendarIcon,
  MapPinIcon,
  Squares2X2Icon,
  ArrowLeftIcon,
  PhotoIcon, 
  TrashIcon, 
  PlusCircleIcon,
  InboxArrowDownIcon 
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

const OrganizerPanel = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const [events, setEvents] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState('approved'); 

  const [eventData, setEventData] = useState({
    title: '', description: '', date: '', time: '', location: '', category: 'Music', image: ''
  });
  const [ticketTypes, setTicketTypes] = useState([{ name: 'General Admission', price: 0, seats: 100 }]);

  const fetchData = async () => {
    try {
      const response = await axios.get(`https://e-commerce-server-47a7.onrender.com/api/events/organizer/${userInfo._id}`);
      setEvents(response.data);

      let allRequests = [];
      for (let evt of response.data) {
        if(evt.status === 'approved') { 
            const resOrders = await axios.get(`https://e-commerce-server-47a7.onrender.com/api/orders/event/${evt._id}`);
            const pending = resOrders.data.filter(o => o.status === 'pending_approval');
            
            const requestsWithTitle = pending.map(o => ({...o, eventTitle: evt.title}));
            allRequests = [...allRequests, ...requestsWithTitle];
        }
      }
      setBookingRequests(allRequests);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo) fetchData();
  }, []);


  const handleRequestAction = async (orderId, action) => {
    try {
      await axios.put('https://e-commerce-server-47a7.onrender.com/api/orders/manage-request', { orderId, action });
      alert(`Request ${action}ed successfully!`);
      fetchData(); 
    } catch (error) {
      alert(error.response?.data?.message || "Action Failed");
    }
  };

  const handleEventChange = (e) => setEventData({ ...eventData, [e.target.name]: e.target.value });
  
  const handleTicketChange = (index, e) => {
    const { name, value } = e.target;
    const newTickets = [...ticketTypes];
    newTickets[index][name] = value;
    setTicketTypes(newTickets);
  };

  const addTicketType = () => setTicketTypes([...ticketTypes, { name: '', price: 0, seats: 0 }]);
  const removeTicketType = (index) => setTicketTypes(ticketTypes.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalData = { ...eventData, ticketTypes, organizer: userInfo._id };
    try {
      const response = await axios.post('https://e-commerce-server-47a7.onrender.com/api/events', finalData);
      if (response.status === 201) {
        alert("Event Submitted Successfully!");
        setEventData({ title: '', description: '', date: '', time: '', location: '', category: 'Music', image: '' });
        setTicketTypes([{ name: 'General', price: 0, seats: 100 }]);
        fetchData();
        setActiveTab('pending');
      }
    } catch (error) { alert("Error creating event."); }
  };

  const filteredEvents = events.filter(e => e.status === activeTab);

  if (!userInfo || userInfo.role !== 'organizer') {
    return <div className="text-center mt-20 text-red-500">Access Denied. Organizer Only.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex flex-1 w-full h-[calc(100vh-4rem)] overflow-hidden">
        
        <aside className="w-1/4 bg-white border-r border-gray-200 hidden md:block overflow-y-auto">
          <div className="p-6">
            <button 
              onClick={() => setActiveTab('create')}
              className={`flex items-center justify-center w-full px-4 py-3 rounded-lg shadow-md transition font-bold mb-8 text-lg ${
                activeTab === 'create' ? 'bg-indigo-800 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              <PlusIcon className="h-6 w-6 mr-2" /> Create Event
            </button>

            <nav className="space-y-3">
              <SidebarItem 
                icon={<InboxArrowDownIcon className="h-6 w-6" />} 
                label="Booking Requests" 
                count={bookingRequests.length}
                isActive={activeTab === 'requests'}
                onClick={() => setActiveTab('requests')}
                activeColor="text-blue-700 bg-blue-50 border-blue-200"
              />

              <div className="border-t border-gray-100 my-4"></div>

              <SidebarItem 
                icon={<CheckCircleIcon className="h-6 w-6" />} 
                label="Live Events" 
                count={events.filter(e => e.status === 'approved').length}
                isActive={activeTab === 'approved'}
                onClick={() => setActiveTab('approved')}
                activeColor="text-green-700 bg-green-50 border-green-200"
              />
              
              <SidebarItem 
                icon={<ClockIcon className="h-6 w-6" />} 
                label="Pending Approval" 
                count={events.filter(e => e.status === 'pending').length}
                isActive={activeTab === 'pending'}
                onClick={() => setActiveTab('pending')}
                activeColor="text-yellow-700 bg-yellow-50 border-yellow-200"
              />

              <SidebarItem 
                icon={<XCircleIcon className="h-6 w-6" />} 
                label="Rejected" 
                count={events.filter(e => e.status === 'rejected').length}
                isActive={activeTab === 'rejected'}
                onClick={() => setActiveTab('rejected')}
                activeColor="text-red-700 bg-red-50 border-red-200"
              />
            </nav>
          </div>
        </aside>

        <main className="w-3/4 flex-1 p-8 bg-gray-50 overflow-y-auto">
          
          {activeTab === 'requests' && (
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-8">Booking Requests</h1>
              {bookingRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-96 bg-white rounded-xl border-2 border-dashed border-gray-300">
                  <InboxArrowDownIcon className="h-16 w-16 text-gray-300 mb-4" />
                  <p className="text-xl text-gray-500 font-medium">No pending requests found.</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Event</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Ticket Info</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {bookingRequests.map((req) => (
                        <tr key={req._id}>
                          <td className="px-6 py-4">
                             <div className="font-bold text-gray-900">{req.user?.name || 'Guest'}</div>
                             <div className="text-xs text-gray-500">{req.user?.email}</div>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-700">{req.eventTitle}</td>
                          <td className="px-6 py-4">
                             <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-bold uppercase mr-2">{req.ticketName}</span>
                             <span className="text-sm font-bold">x {req.quantity}</span>
                             <div className="text-xs text-gray-500 mt-1">Total: ₹{req.totalPrice}</div>
                          </td>
                          <td className="px-6 py-4 flex space-x-3">
                            <button 
                              onClick={() => handleRequestAction(req._id, 'approve')}
                              className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm font-bold hover:bg-green-700 shadow-sm"
                            >
                              Approve
                            </button>
                            <button 
                              onClick={() => handleRequestAction(req._id, 'reject')}
                              className="bg-white border border-red-500 text-red-600 px-3 py-1.5 rounded-md text-sm font-bold hover:bg-red-50"
                            >
                              Decline
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'create' && (
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center mb-6">
                <button onClick={() => setActiveTab('approved')} className="mr-4 p-2 bg-white rounded-full shadow hover:bg-gray-100">
                   <ArrowLeftIcon className="h-5 w-5 text-gray-600"/>
                </button>
                <h1 className="text-2xl font-bold text-gray-900">Create New Event</h1>
              </div>
              <form onSubmit={handleSubmit} className="space-y-8 pb-10">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">Event Information</h2>
                  <div className="grid grid-cols-1 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                      <input type="text" name="title" value={eventData.title} required onChange={handleEventChange} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select name="category" value={eventData.category} onChange={handleEventChange} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500">
                          <option>Music</option><option>Technology</option><option>Business</option><option>Workshop</option><option>Health</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                        <input type="text" name="location" value={eventData.location} required onChange={handleEventChange} className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label><input type="date" name="date" value={eventData.date} required onChange={handleEventChange} className="w-full p-2 border border-gray-300 rounded" /></div>
                      <div><label className="block text-sm font-medium text-gray-700 mb-1">Time</label><input type="time" name="time" value={eventData.time} required onChange={handleEventChange} className="w-full p-2 border border-gray-300 rounded" /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea name="description" value={eventData.description} rows="3" required onChange={handleEventChange} className="w-full p-2 border border-gray-300 rounded"></textarea></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label><input type="text" name="image" value={eventData.image} onChange={handleEventChange} className="w-full p-2 border border-gray-300 rounded" /></div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                  <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h2 className="text-lg font-bold text-gray-800">Tickets & Pricing</h2>
                    <button type="button" onClick={addTicketType} className="flex items-center text-sm text-indigo-600 font-bold"><PlusCircleIcon className="h-5 w-5 mr-1" /> Add Ticket Type</button>
                  </div>
                  <div className="space-y-4">
                    {ticketTypes.map((ticket, index) => (
                      <div key={index} className="flex gap-4 items-end bg-gray-50 p-4 rounded-lg border">
                        <div className="flex-grow"><label className="text-xs text-gray-500">Name</label><input type="text" name="name" value={ticket.name} onChange={(e) => handleTicketChange(index, e)} className="w-full p-2 border rounded" /></div>
                        <div className="w-24"><label className="text-xs text-gray-500">Price</label><input type="number" name="price" value={ticket.price} onChange={(e) => handleTicketChange(index, e)} className="w-full p-2 border rounded" /></div>
                        <div className="w-24"><label className="text-xs text-gray-500">Seats</label><input type="number" name="seats" value={ticket.seats} onChange={(e) => handleTicketChange(index, e)} className="w-full p-2 border rounded" /></div>
                        {ticketTypes.length > 1 && (<button type="button" onClick={() => removeTicketType(index)} className="text-red-500 p-2"><TrashIcon className="h-5 w-5" /></button>)}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-end gap-4">
                  <button type="button" onClick={() => setActiveTab('approved')} className="px-6 py-3 border rounded-lg font-bold">Cancel</button>
                  <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-bold shadow-lg">Publish Event</button>
                </div>
              </form>
            </div>
          )}

          {['approved', 'pending', 'rejected'].includes(activeTab) && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 capitalize">
                  {activeTab === 'approved' ? 'Live Events' : activeTab === 'pending' ? 'Pending Approval' : 'Rejected Events'}
                </h1>
                <span className="text-gray-500 font-medium">Showing {filteredEvents.length} results</span>
              </div>

              {loading ? <div className="text-center py-20">Loading...</div> : filteredEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-96 bg-white rounded-xl border-2 border-dashed border-gray-300">
                  <Squares2X2Icon className="h-16 w-16 text-gray-300 mb-4" />
                  <p className="text-xl text-gray-500 font-medium">No events found.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredEvents.map((event) => (
                    <EventCard 
                      key={event._id} 
                      event={event} 
                      statusColor={activeTab === 'approved' ? 'border-green-500' : activeTab === 'pending' ? 'border-yellow-500' : 'border-red-500'} 
                    />
                  ))}
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
};

const SidebarItem = ({ icon, label, count, isActive, onClick, activeColor }) => (
  <button onClick={onClick} className={`w-full flex items-center justify-between px-5 py-4 text-base font-medium rounded-xl transition-all duration-200 border ${isActive ? `${activeColor} shadow-sm` : 'text-gray-600 hover:bg-gray-100 border-transparent'}`}>
    <div className="flex items-center">{icon}<span className="ml-3">{label}</span></div>
    {count > 0 && <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isActive ? 'bg-white bg-opacity-60' : 'bg-gray-200 text-gray-700'}`}>{count}</span>}
  </button>
);

const EventCard = ({ event, statusColor }) => (
  <div className={`bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border-l-4 ${statusColor} overflow-hidden flex flex-col`}>
    <div className="p-6 flex-grow">
      <div className="flex justify-between items-start mb-4">
        <span className="bg-gray-100 text-gray-700 text-xs font-bold px-2.5 py-1 rounded uppercase">{event.category}</span>
        <span className="text-gray-400 text-xs font-medium">{new Date(event.createdAt).toLocaleDateString()}</span>
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-3 truncate">{event.title}</h3>
      <div className="space-y-3 text-sm text-gray-600">
        <div className="flex items-center"><CalendarIcon className="h-5 w-5 mr-3 text-gray-400" />{event.date} | {event.time}</div>
        <div className="flex items-center"><MapPinIcon className="h-5 w-5 mr-3 text-gray-400" />{event.location}</div>
      </div>
    </div>
    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
       <span className="text-sm font-medium text-gray-500">{event.ticketTypes.length} Ticket Types</span>
       {event.status === 'approved' && (
         <Link to={`/organizer/event/${event._id}/bookings`} className="text-white bg-indigo-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition shadow-md">View Bookings</Link>
       )}
    </div>
  </div>
);

export default OrganizerPanel;