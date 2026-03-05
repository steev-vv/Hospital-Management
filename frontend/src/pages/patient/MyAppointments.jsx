import { useState, useEffect } from 'react';
import API from '../../api';
import { FaClipboardList, FaCalendarAlt, FaClock, FaUserMd, FaTimes } from 'react-icons/fa';

export default function MyAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const res = await API.get('/appointments/my');
            setAppointments(res.data.appointments);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
        try {
            await API.put(`/appointments/${id}/cancel`);
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to cancel');
        }
    };

    const filteredAppointments = filter === 'all'
        ? appointments
        : appointments.filter((a) => a.status === filter);

    const statusColors = {
        pending: '#f59e0b',
        confirmed: '#10b981',
        completed: '#6366f1',
        cancelled: '#ef4444',
        'no-show': '#8b5cf6',
        rescheduled: '#06b6d4',
    };

    return (
        <div className="page-content">
            <div className="page-header">
                <h1><FaClipboardList /> My Appointments</h1>
                <p>View and manage your appointment history</p>
            </div>

            <div className="filter-bar">
                {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
                    <button
                        key={f}
                        className={`filter-chip ${filter === f ? 'active' : ''}`}
                        onClick={() => setFilter(f)}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="loading-container"><div className="loading-spinner" /></div>
            ) : filteredAppointments.length > 0 ? (
                <div className="appointments-list">
                    {filteredAppointments.map((appt) => (
                        <div key={appt._id} className="appointment-card">
                            <div className="appt-left">
                                <div className="appt-doctor">
                                    <FaUserMd className="appt-icon" />
                                    <div>
                                        <h3>{appt.doctor_name}</h3>
                                        <span className="appt-spec">{appt.specialization}</span>
                                    </div>
                                </div>
                                <div className="appt-details">
                                    <span><FaCalendarAlt /> {appt.date}</span>
                                    <span><FaClock /> {appt.time_slot}</span>
                                </div>
                                {appt.reason && <p className="appt-reason">Reason: {appt.reason}</p>}
                            </div>
                            <div className="appt-right">
                                <span
                                    className="status-badge"
                                    style={{ background: statusColors[appt.status] || '#666' }}
                                >
                                    {appt.status}
                                </span>
                                {(appt.status === 'pending' || appt.status === 'confirmed') && (
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => handleCancel(appt._id)}
                                    >
                                        <FaTimes /> Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <p>No appointments found.</p>
                </div>
            )}
        </div>
    );
}
