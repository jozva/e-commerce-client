import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import EventDetails from './pages/EventDetails';
import CreateEvent from './pages/CreateEvent';
import Login from './pages/Login';   
import Signup from './pages/Signup'; 
import MyOrders from './pages/MyOrders';
import AdminDashboard from './pages/AdminDashboard'; 
import OrganizerPanel from './pages/OrganizerPanel';
import EventBookings from './pages/EventBookings';
import MyTickets from './pages/MyTickets';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/event/:id" element={<EventDetails />} />
        <Route path="/create-event" element={<CreateEvent />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/my-tickets" element={<MyTickets/>} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/organizer-panel" element={<OrganizerPanel />} />
        <Route path="/organizer/event/:id/bookings" element={<EventBookings />} />
      </Routes>
    </Router>
  );
}

export default App;
MyTickets