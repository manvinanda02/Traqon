import React from 'react'
import {
  BrowserRouter as Router,
  Routes, 
  Route,
  useLocation,
  Navigate
} from 'react-router-dom';
import './App.css';
import Contact from './pages/Contact';
import Apply from './pages/Apply';
import UserLogin from './pages/UserLogin';
import AdminLogin from './pages/AdminLogin';
import HomePage from './pages/HomePage'; // Tumhara Home page
import Navbar from './components/Navbar'; // Common Navbar
import Footer from './components/Footer'; // Common Footer
import LoginForm from './components/LoginForm';
import UserDashboard from './pages/UserDashboard';
import LiveLocation from './pages/LiveLocation'; // Example of new pages
import FastagMonitoring from './pages/FastagMonitoring'; // Example of new pages
import Shipments from './pages/Shipments'; // Make sure this is imported
import History from './pages/History'; // Make sure this is imported
import AdminDashboard from './pages/AdminDashboard'; // Import AdminDashboard
import AdminUserManagement from './pages/AdminUserManagement';
import AdminVehicleManagement from './pages/AdminVehicleManagement';
import AdminAllocation from './pages/AdminAllocation';
import AdminLiveLocation from './pages/AdminLiveLocation';
import AdminFastagMonitoring from './pages/AdminFastagMonitoring';
import AdminHistory from './pages/AdminHistory';
import AdminSimTracking from './pages/AdminSimTracking'; // Import Admin SIM tracking page
import AdminUnifiedTracking from './pages/AdminUnifiedTracking';
import AdminProfile from './pages/AdminProfile';
import UserProfile from './pages/UserProfile';
import ProtectedRoute from './components/ProtectedRoute';
import { NotificationProvider } from './contexts/NotificationContext';
import { SearchProvider } from './contexts/SearchContext';

const Layout = () => {
  const location = useLocation();
  
  // Define which paths you want to hide the Navbar and Footer for
  const hideNavAndFooter = [
    '/userdashboard',
    '/live-location',
    '/fastag-monitoring',
    '/shipments',
    '/history',
    '/user/dashboard',
    '/user/profile',
    '/admin/dashboard',
    '/admin/user-management',
    '/admin/vehicle-management',
    '/admin/allocation',
    '/admin/live-location',
    '/admin/fastag-monitoring',
    '/admin/history',
    '/admin/sim-tracking',
    '/admin/unified-tracking',
    '/admin/profile'
  ].includes(location.pathname);

  return (
    <>
      {!hideNavAndFooter && <Navbar />}
      <div className="container my-3">
        <Routes>
          <Route exact path="/" element={<HomePage />} />
          <Route exact path="/contact" element={<Contact />} />
          <Route exact path="/apply" element={<Apply />} />
          <Route exact path="/login" element={<LoginForm />} />
          <Route exact path="/login/user" element={<UserLogin />} />
          <Route exact path="/login/admin" element={<AdminLogin />} />

          <Route
            exact
            path="/userdashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route exact path="/user/dashboard" element={<UserDashboard />} />
          <Route exact path="/live-location" element={<LiveLocation />} />
          <Route exact path="/fastag-monitoring" element={<FastagMonitoring />} />
          <Route
            exact
            path="/shipments"
            element={
              <ProtectedRoute>
                <Shipments />
              </ProtectedRoute>
            }
          />
          <Route exact path="/history" element={<History />} />
          <Route path="/user/profile" element={<UserProfile />} />
          
          <Route exact path="/admin/dashboard" element={<AdminDashboard />} />
          <Route exact path="/admin/user-management" element={<AdminUserManagement />} />
          <Route exact path="/admin/vehicle-management" element={<AdminVehicleManagement />} />
          <Route exact path="/admin/allocation" element={<AdminAllocation />} />
          <Route exact path="/admin/unified-tracking" element={<AdminUnifiedTracking />} />
          <Route exact path="/admin/history" element={<AdminHistory />} />
          <Route exact path="/admin/profile" element={<AdminProfile />} />
        </Routes>
      </div>
      {!hideNavAndFooter && <Footer />}
    </>
  );
};

function App() {
  return (
    <SearchProvider>
      <Router>
        <NotificationProvider>
          <Layout />
        </NotificationProvider>
      </Router>
    </SearchProvider>
  );
}

export default App;