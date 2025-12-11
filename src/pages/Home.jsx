import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import EventCard from '../components/EventCard';
import axios from 'axios';

const Home = () => {
  const [events, setEvents] = useState([]); 
  const [filteredEvents, setFilteredEvents] = useState([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get('https://e-commerce-server-47a7.onrender.com/api/events');
        setEvents(response.data);
        setFilteredEvents(response.data); 
        setLoading(false);
      } catch (error) {
        console.error("Error fetching events:", error);
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const handleSearch = (searchTerm) => {
    const term = searchTerm.toLowerCase();

    const results = events.filter(event => 
      event.title.toLowerCase().includes(term) ||      
      event.location.toLowerCase().includes(term) ||   
      event.category.toLowerCase().includes(term)      
    );

    setFilteredEvents(results);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <HeroSection onSearch={handleSearch} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
            <p className="text-gray-600 mt-2">Explore the best events happening around you</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">Loading events...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <EventCard key={event._id} event={event} />
              ))
            ) : (
              <div className="col-span-3 text-center py-10 text-gray-500">
                No events found matching your search.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;