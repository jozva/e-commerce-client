import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('userInfo'));
  const role = user?.role; 

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    alert("Logged out successfully");
    navigate('/login');
    window.location.reload();
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">

          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-primary">
              EventMinds
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">



            {user && (
              <Link to="/my-tickets" className="text-gray-600 hover:text-primary transition font-medium">
                My Tickets
              </Link>
            )}

            {(role === 'organizer') && (
              <Link to="/organizer-panel" className="text-gray-600 hover:text-primary transition font-medium">
                Organizer Panel
              </Link>
            )}

            {role === 'admin' && (
              <Link to="/admin" className="text-red-600 hover:text-red-800 transition font-bold">
                Admin Dashboard
              </Link>
            )}

            {user ? (
              <div className="flex items-center space-x-4 border-l pl-6 ml-2 border-gray-200">
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500 uppercase">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-50 text-red-600 px-4 py-2 rounded-md hover:bg-red-100 transition border border-red-200 text-sm font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4 ml-4">
                <Link to="/login" className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-md font-medium hover:bg-indigo-700 transition hover:text-white font-medium">Log in</Link>
                <Link to="/signup" className=" text-black px-4 py-2 rounded-md hover:bg-indigo-700 transition hover:text-white ont-medium">
                  Sign Up
                </Link>
              </div>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;