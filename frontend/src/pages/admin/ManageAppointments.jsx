import { useState, useEffect } from 'react';
import API from '../../api';
import {
    FaClipboardList, FaCalendarAlt, FaClock, FaUserMd, FaUser,
    FaCheck, FaTimes, FaExchangeAlt, FaTrash, FaEdit
} from 'react-icons/fa';

export default function ManageAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState({});

    useEffect(() => {
        fetchAppointments();
        fetchDoctors();
    }, []);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const res = await API.get('/admin/appointments');
            setAppointments(res.data.appointments);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchDoctors = async () => {
        try {
            const res = await API.get('/admin/doctors');
            setDoctors(res.data.doctors);
        } catch (err) {
            console.error(err);
        }
    };

    const updateAppointment = async (id, data) => {
        try {
            await API.put(`/admin/appointments/${id}`, data);
            setEditingId(null);
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to update');
        }
    };

    const deleteAppointment = async (id) => {
        if (!window.confirm('Delete this appointment permanently?')) return;
        try {
            await API.delete(`/admin/appointments/${id}`);
            fetchAppointments();
        } catch (err) {
            alert(err.response?.data?.detail || 'Failed to delete');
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
                <h1><FaClipboardList /> Manage Appointments</h1>
                <p>View and manage all appointments in the system</p>
            </div>

            <div className="filter-bar">
                {['all', 'pending', 'confirmed', 'completed', 'cancelled', 'no-show'].map((f) => (
                    <button
                        key={f}
                        className={`filter-chip ${filter === f ? 'active' : ''}`}
                        onClick={() => setFilter(f)}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                        {f !== 'all' && (
                            <span className="filter-count">
                                {appointments.filter((a) => a.status === f).length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="loading-container"><div className="loading-spinner" /></div>
            ) : filteredAppointments.length > 0 ? (
                <div className="appointments-list">
                    {filteredAppointments.map((appt) => (
                        <div key={appt._id} className="appointment-card admin-card">
                            <div className="appt-left">
                                <div className="appt-info-row">
                                    <div className="appt-doctor">
                                        <FaUser className="appt-icon" />
                                        <div>
                                            <h3>{appt.patient_name}</h3>
                                            <span className="appt-spec">{appt.patient_email}</span>
                                        </div>
                                    </div>
                                    <div className="appt-doctor">
                                        <FaUserMd className="appt-icon doc-icon" />
                                        <div>
                                            <h3>{appt.doctor_name}</h3>
                                            <span className="appt-spec">{appt.specialization}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="appt-details">
                                    <span><FaCalendarAlt /> {appt.date}</span>
                                    <span><FaClock /> {appt.time_slot}</span>
                                </div>
                            </div>

                            <div className="appt-right">
                                <span className="status-badge" style={{ background: statusColors[appt.status] || '#666' }}>
                                    {appt.status}
                                </span>

                                {editingId === appt._id ? (
                                    <div className="edit-form-inline">
                                        <select
                                            value={editData.status || appt.status}
                                            onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="completed">Completed</option>
                                            <option value="cancelled">Cancelled</option>
                                            <option value="no-show">No-Show</option>
                                            <option value="rescheduled">Rescheduled</option>
                                        </select>
                                        <input
                                            type="date"
                                            value={editData.date || appt.date}
                                            onChange={(e) => setEditData({ ...editData, date: e.target.value })}
                                        />
                                        <input
                                            type="time"
                                            value={editData.time_slot || appt.time_slot}
                                            onChange={(e) => setEditData({ ...editData, time_slot: e.target.value })}
                                        />
                                        <select
                                            value={editData.doctor_id || appt.doctor_id}
                                            onChange={(e) => setEditData({ ...editData, doctor_id: e.target.value })}
                                        >
                                            {doctors.map((d) => (
                                                <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>
                                            ))}
                                        </select>
                                        <div className="edit-actions">
                                            <button className="btn btn-success btn-sm" onClick={() => updateAppointment(appt._id, editData)}>
                                                <FaCheck /> Save
                                            </button>
                                            <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="action-buttons">
                                        {appt.status === 'pending' && (
                                            <button className="btn btn-success btn-sm" onClick={() => updateAppointment(appt._id, { status: 'confirmed' })}>
                                                <FaCheck /> Confirm
                                            </button>
                                        )}
                                        <button className="btn btn-primary btn-sm" onClick={() => { setEditingId(appt._id); setEditData({}); }}>
                                            <FaEdit /> Edit
                                        </button>
                                        <button className="btn btn-danger btn-sm" onClick={() => deleteAppointment(appt._id)}>
                                            <FaTrash />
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
