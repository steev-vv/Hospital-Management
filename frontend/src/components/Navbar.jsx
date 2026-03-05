import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { FaHospitalAlt } from 'react-icons/fa';
import { useState } from 'react';

export default function Navbar() {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getNavLinks = () => {
        if (!user) return [];
        switch (user.role) {
            case 'patient':
                return [
                    { path: '/patient', label: 'Dashboard' },
                    { path: '/patient/doctors', label: 'Browse Doctors' },
                    { path: '/patient/book', label: 'Book Appointment' },
                    { path: '/patient/appointments', label: 'My Appointments' },
                ];
            case 'doctor':
                return [
                    { path: '/doctor', label: 'Dashboard' },
                    { path: '/doctor/appointments', label: 'Appointments' },
                ];
            case 'admin':
                return [
                    { path: '/admin', label: 'Dashboard' },
                    { path: '/admin/appointments', label: 'Appointments' },
                    { path: '/admin/doctors', label: 'Doctors' },
                    { path: '/admin/patients', label: 'Patients' },
                ];
            default:
                return [];
        }
    };

    const links = getNavLinks();
    const roleBadgeColors = {
        patient: '#00d4aa',
        doctor: '#667eea',
        admin: '#f093fb',
    };

    if (!isAuthenticated) return null;

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to={`/${user?.role}`} className="navbar-brand">
                    <FaHospitalAlt className="navbar-logo" />
                    <span>SAMS</span>
                </Link>

                <div className={`navbar-links ${mobileMenuOpen ? 'active' : ''}`}>
                    {links.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`navbar-link ${location.pathname === link.path ? 'active' : ''}`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                <div className="navbar-right">
                    <div className="navbar-user">
                        <span className="user-name">{user?.name}</span>
                        <span className="role-badge" style={{ background: roleBadgeColors[user?.role] }}>
                            {user?.role}
                        </span>
                    </div>
                    <button className="btn-logout" onClick={handleLogout} title="Logout">
                        <FiLogOut />
                    </button>
                    <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <FiX /> : <FiMenu />}
                    </button>
                </div>
            </div>
        </nav>
    );
}
