import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarIcon, MapPinIcon } from '@heroicons/react/24/outline';

const EventCard = ({ event }) => {
  const lowestPrice = event.ticketTypes && event.ticketTypes.length > 0 
    ? event.ticketTypes[0].price 
    : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100 flex flex-col h-full">
      <div className="relative h-48">
        <img 
          src={event.image || "https://via.placeholder.com/400x200?text=No+Image"} 
          alt={event.title} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-sm font-bold text-primary shadow">
          ₹{lowestPrice}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="text-sm text-indigo-600 font-semibold mb-2 uppercase tracking-wide">
          {event.category}
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{event.title}</h3>
        
        <div className="flex items-center text-gray-500 text-sm mb-2">
          <CalendarIcon className="h-4 w-4 mr-2" />
          <span>{event.date} | {event.time}</span>
        </div>
        
        <div className="flex items-center text-gray-500 text-sm mb-4">
          <MapPinIcon className="h-4 w-4 mr-2" />
          <span>{event.location}</span>
        </div>

        <div className="mt-auto">
          <Link to={`/event/${event._id}`} className="w-full block text-center bg-gray-100 text-primary font-semibold py-2 rounded hover:bg-indigo-800 hover:text-white transition-colors duration-200">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;