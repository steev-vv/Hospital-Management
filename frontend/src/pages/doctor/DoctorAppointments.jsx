import { useState, useEffect } from 'react';
import API from '../../api';
import { FaClipboardList, FaCalendarAlt, FaClock, FaUser, FaCheck, FaBan, FaThumbsUp } from 'react-icons/fa';

export default function DoctorAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const res = await API.get('/doctor/appointments');
            setAppointments(res.data.appointments);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await API.put(`/doctor/appointments/${id}/status`, { status });
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to update status');
        }
    };

    const today = new Date().toISOString().split('T')[0];

    const filteredAppointments = (() => {
        let filtered = appointments;
        if (filter === 'upcoming') filtered = filtered.filter((a) => a.date >= today && ['pending', 'confirmed'].includes(a.status));
        else if (filter === 'past') filtered = filtered.filter((a) => a.date < today || ['completed', 'no-show', 'cancelled'].includes(a.status));
        else if (filter !== 'all') filtered = filtered.filter((a) => a.status === filter);
        return filtered;
    })();

    const statusColors = {
        pending: '#f59e0b',
        confirmed: '#10b981',
        completed: '#6366f1',
        cancelled: '#ef4444',
        'no-show': '#8b5cf6',
    };

    return (
        <div className="page-content">
            <div className="page-header">
                <h1><FaClipboardList /> My Appointments</h1>
                <p>View and manage your patient appointments</p>
            </div>

            <div className="filter-bar">
                {['all', 'upcoming', 'past', 'pending', 'confirmed', 'completed'].map((f) => (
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
                                    <FaUser className="appt-icon" />
                                    <div>
                                        <h3>{appt.patient_name}</h3>
                                        <span className="appt-spec">{appt.patient_email}</span>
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
                                    <div className="action-buttons">
                                        {appt.status === 'pending' && (
                                            <button
                                                className="btn btn-success btn-sm"
                                                onClick={() => updateStatus(appt._id, 'confirmed')}
                                                title="Confirm"
                                            >
                                                <FaThumbsUp /> Confirm
                                            </button>
                                        )}
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => updateStatus(appt._id, 'completed')}
                                            title="Mark Completed"
                                        >
                                            <FaCheck /> Completed
                                        </button>
                                        <button
                                            className="btn btn-warning btn-sm"
                                            onClick={() => updateStatus(appt._id, 'no-show')}
                                            title="Mark No-Show"
                                        >
                                            <FaBan /> No-Show
                                        </button>
                                    </div>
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
