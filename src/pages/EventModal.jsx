import React from 'react';
import { XMarkIcon, CalendarIcon, MapPinIcon, UserIcon } from '@heroicons/react/24/outline';

const EventModal = ({ event, onClose, onAction }) => {
  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center  bg-opacity-60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative animate-fade-in">
        
        <button onClick={onClose} className="absolute top-4 right-4 bg-gray-100 p-2 rounded-full hover:bg-gray-200 transition z-10">
          <XMarkIcon className="h-6 w-6 text-gray-600" />
        </button>

        <img 
          src={event.image || "https://via.placeholder.com/800x400"} 
          alt={event.title} 
          className="w-full h-64 object-cover"
        />

        <div className="p-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                {event.category}
              </span>
              <h2 className="text-3xl font-bold text-gray-900 mt-2">{event.title}</h2>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-bold uppercase ${
              event.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
              event.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {event.status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-gray-600 text-sm">
            <div className="flex items-center"><UserIcon className="h-5 w-5 mr-2 text-gray-400"/> By: {event.organizer?.name || 'Unknown'}</div>
            <div className="flex items-center"><CalendarIcon className="h-5 w-5 mr-2 text-gray-400"/> {event.date} | {event.time}</div>
            <div className="flex items-center col-span-2"><MapPinIcon className="h-5 w-5 mr-2 text-gray-400"/> {event.location}</div>
          </div>

          <div className="mb-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase mb-2">Description</h3>
            <p className="text-gray-600 leading-relaxed text-sm">{event.description}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase mb-3">Ticket Pricing</h3>
            <div className="space-y-2">
              {event.ticketTypes.map((t, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{t.name}</span>
                  <span className="font-bold">₹{t.price} ({t.seats} seats)</span>
                </div>
              ))}
            </div>
          </div>

          {event.status === 'pending' && (
            <div className="flex gap-4 pt-4 border-t border-gray-100">
              <button 
                onClick={() => onAction(event._id, 'rejected')}
                className="flex-1 py-3 border border-red-500 text-red-600 font-bold rounded-lg hover:bg-red-50"
              >
                Reject
              </button>
              <button 
                onClick={() => onAction(event._id, 'approved')}
                className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 shadow-lg"
              >
                Approve & Publish
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventModal;