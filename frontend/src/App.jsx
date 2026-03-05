import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';

// Patient
import PatientDashboard from './pages/patient/PatientDashboard';
import BrowseDoctors from './pages/patient/BrowseDoctors';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import Chatbot from './pages/patient/Chatbot';

// Doctor
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageAppointments from './pages/admin/ManageAppointments';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManagePatients from './pages/admin/ManagePatients';

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <>
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={isAuthenticated ? <Navigate to={`/${user?.role}`} /> : <Login />} />
          <Route path="/signup" element={isAuthenticated ? <Navigate to={`/${user?.role}`} /> : <Signup />} />

          {/* Patient Routes */}
          <Route path="/patient" element={<ProtectedRoute allowedRole="patient"><PatientDashboard /></ProtectedRoute>} />
          <Route path="/patient/doctors" element={<ProtectedRoute allowedRole="patient"><BrowseDoctors /></ProtectedRoute>} />
          <Route path="/patient/book" element={<ProtectedRoute allowedRole="patient"><BookAppointment /></ProtectedRoute>} />
          <Route path="/patient/appointments" element={<ProtectedRoute allowedRole="patient"><MyAppointments /></ProtectedRoute>} />

          {/* Doctor Routes */}
          <Route path="/doctor" element={<ProtectedRoute allowedRole="doctor"><DoctorDashboard /></ProtectedRoute>} />
          <Route path="/doctor/appointments" element={<ProtectedRoute allowedRole="doctor"><DoctorAppointments /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/appointments" element={<ProtectedRoute allowedRole="admin"><ManageAppointments /></ProtectedRoute>} />
          <Route path="/admin/doctors" element={<ProtectedRoute allowedRole="admin"><ManageDoctors /></ProtectedRoute>} />
          <Route path="/admin/patients" element={<ProtectedRoute allowedRole="admin"><ManagePatients /></ProtectedRoute>} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </main>

      {/* Chatbot only for patients */}
      {isAuthenticated && user?.role === 'patient' && <Chatbot />}
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
