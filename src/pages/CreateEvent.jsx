import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { PhotoIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/outline';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateEvent = () => {
  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  if (!userInfo) {
     window.location.href = '/login';
  }

  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    category: 'Music',
    image: ''
  });

  const [ticketTypes, setTicketTypes] = useState([
    { name: 'General Admission', price: "", seats: "" }
  ]);

  const handleChange = (e) => {
    setEventData({ ...eventData, [e.target.name]: e.target.value });
  };

  const handleTicketChange = (index, e) => {
    const { name, value } = e.target;
    const newTickets = [...ticketTypes];
    newTickets[index][name] = value;
    setTicketTypes(newTickets);
  };

  const addTicketType = () => {
    setTicketTypes([...ticketTypes, { name: '', price: "", seats: "" }]);
  };

  const removeTicketType = (index) => {
    const newTickets = ticketTypes.filter((_, i) => i !== index);
    setTicketTypes(newTickets);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const finalData = {
      ...eventData,
      ticketTypes,
      organizer: userInfo._id 
    };

    try {
      const response = await axios.post('https://e-commerce-server-47a7.onrender.com/api/events', finalData);
      
      if (response.status === 201) {
        alert("Event Submitted Successfully! Your new event will be updated within 24 hours (after Admin Approval).");
        navigate('/'); 
      }
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Error creating event. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Event</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800 mb-4 border-b pb-2">Event Details</h2>
            
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                <input type="text" name="title" required onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select name="category" onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary">
                    <option>Music</option>
                    <option>Technology</option>
                    <option>Business</option>
                    <option>Workshop</option>
                    <option>Health</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input type="text" name="location" required onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input type="date" name="date" required onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                  <input type="time" name="time" required onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea name="description" rows="4" required onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary"></textarea>
              </div>

               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input type="text" name="image" placeholder="https://..." onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-4 border-b pb-2">
              <h2 className="text-xl font-semibold text-gray-800">Tickets & Pricing</h2>
              <button type="button" onClick={addTicketType} className="flex items-center text-sm text-primary font-bold">
                <PlusCircleIcon className="h-5 w-5 mr-1" /> Add Ticket Type
              </button>
            </div>
            
            <div className="space-y-4">
              {ticketTypes.map((ticket, index) => (
                <div key={index} className="flex flex-col md:flex-row gap-4 items-end bg-gray-50 p-4 rounded-md border border-gray-200">
                  <div className="flex-grow w-full">
                    <input type="text" name="name" placeholder="Ticket Name" value={ticket.name}
                      onChange={(e) => handleTicketChange(index, e)}
                      className="w-full p-2 border border-gray-300 rounded" />
                  </div>
                  <div className="w-full md:w-32">
                    <input type="number" name="price" placeholder="Price" value={ticket.price}
                      onChange={(e) => handleTicketChange(index, e)}
                      className="w-full p-2 border border-gray-300 rounded" />
                  </div>
                  <div className="w-full md:w-32">
                    <input type="number" name="seats" placeholder="Seats" value={ticket.seats}
                      onChange={(e) => handleTicketChange(index, e)}
                      className="w-full p-2 border border-gray-300 rounded" />
                  </div>
                  {ticketTypes.length > 1 && (
                    <button type="button" onClick={() => removeTicketType(index)} className="text-red-500 p-2">
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="bg-indigo-800 text-white px-8 py-3 rounded-lg font-bold shadow-md hover:bg-indigo-700 transition">
              Publish Event
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default CreateEvent;