import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api';
import { FaCalendarPlus, FaUserMd, FaClipboardList, FaRobot } from 'react-icons/fa';

export default function PatientDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, completed: 0 });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await API.get('/appointments/my');
            const appointments = res.data.appointments;
            setStats({
                total: appointments.length,
                pending: appointments.filter((a) => a.status === 'pending').length,
                confirmed: appointments.filter((a) => a.status === 'confirmed').length,
                completed: appointments.filter((a) => a.status === 'completed').length,
            });
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Welcome back, {user?.name} 👋</h1>
                    <p>Manage your appointments and health records</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card stat-card-blue">
                    <div className="stat-icon"><FaClipboardList /></div>
                    <div className="stat-info">
                        <h3>{stats.total}</h3>
                        <p>Total Appointments</p>
                    </div>
                </div>
                <div className="stat-card stat-card-yellow">
                    <div className="stat-icon"><FaClipboardList /></div>
                    <div className="stat-info">
                        <h3>{stats.pending}</h3>
                        <p>Pending</p>
                    </div>
                </div>
                <div className="stat-card stat-card-green">
                    <div className="stat-icon"><FaClipboardList /></div>
                    <div className="stat-info">
                        <h3>{stats.confirmed}</h3>
                        <p>Confirmed</p>
                    </div>
                </div>
                <div className="stat-card stat-card-purple">
                    <div className="stat-icon"><FaClipboardList /></div>
                    <div className="stat-info">
                        <h3>{stats.completed}</h3>
                        <p>Completed</p>
                    </div>
                </div>
            </div>

            <div className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="action-grid">
                    <Link to="/patient/book" className="action-card">
                        <FaCalendarPlus className="action-icon" />
                        <h3>Book Appointment</h3>
                        <p>Schedule a new appointment with a doctor</p>
                    </Link>
                    <Link to="/patient/doctors" className="action-card">
                        <FaUserMd className="action-icon" />
                        <h3>Browse Doctors</h3>
                        <p>Find doctors by specialization</p>
                    </Link>
                    <Link to="/patient/appointments" className="action-card">
                        <FaClipboardList className="action-icon" />
                        <h3>My Appointments</h3>
                        <p>View your appointment history</p>
                    </Link>
                </div>
            </div>
        </div>
    );
}
