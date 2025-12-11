import React from 'react';

const HeroSection = ({ onSearch }) => {
  
  return (
    <div className="relative bg-gray-900 text-white py-20">
      <div className="absolute inset-0 overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80" 
          alt="Concert Crowd" 
          className="w-full h-full object-cover opacity-40"
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Discover Events That Ignite Your Passion
        </h1>
        <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
          From music festivals to tech conferences, find the perfect experience for you.
        </p>

        <div className="bg-white p-4 rounded-lg shadow-lg max-w-3xl mx-auto flex flex-col md:flex-row gap-4">
          <input 
            type="text" 
            placeholder="Search events, location, or category..." 
            className="flex-grow p-3 border rounded text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary"
            
            onChange={(e) => onSearch(e.target.value)} 
          />
          
          <button className="bg-indigo-800 text-white px-8 py-3 rounded font-semibold hover:bg-indigo-700 transition">
            Search
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;