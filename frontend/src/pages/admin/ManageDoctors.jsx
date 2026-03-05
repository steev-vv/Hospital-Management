import { useState, useEffect } from 'react';
import API from '../../api';
import { FaUserMd, FaPlus, FaEdit, FaTrash, FaTimes, FaCheck } from 'react-icons/fa';

const EMPTY_DOCTOR = {
    name: '', email: '', password: '', specialization: '', qualification: '',
    experience: 0, phone: '', bio: '', consultation_fee: 500,
    available_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    available_slots: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'],
};

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ALL_SLOTS = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
];

export default function ManageDoctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState(EMPTY_DOCTOR);
    const [editingId, setEditingId] = useState(null);
    const [formError, setFormError] = useState('');

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const res = await API.get('/admin/doctors');
            setDoctors(res.data.doctors);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const openAddModal = () => {
        setFormData(EMPTY_DOCTOR);
        setEditingId(null);
        setFormError('');
        setShowModal(true);
    };

    const openEditModal = (doctor) => {
        setFormData({
            name: doctor.name,
            specialization: doctor.specialization,
            qualification: doctor.qualification,
            experience: doctor.experience,
            phone: doctor.phone || '',
            bio: doctor.bio || '',
            consultation_fee: doctor.consultation_fee,
            available_days: doctor.available_days || [],
            available_slots: doctor.available_slots || [],
        });
        setEditingId(doctor._id);
        setFormError('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        try {
            if (editingId) {
                await API.put(`/admin/doctors/${editingId}`, formData);
            } else {
                await API.post('/admin/doctors', formData);
            }
            setShowModal(false);
            fetchDoctors();
        } catch (err) {
            setFormError(err.response?.data?.detail || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this doctor permanently? All their data will be removed.')) return;
        try {
            await API.delete(`/admin/doctors/${id}`);
            fetchDoctors();
        } catch (err) {
            alert(err.response?.data?.detail || 'Delete failed');
        }
    };

    const toggleDay = (day) => {
        setFormData((prev) => ({
            ...prev,
            available_days: prev.available_days.includes(day)
                ? prev.available_days.filter((d) => d !== day)
                : [...prev.available_days, day],
        }));
    };

    const toggleSlot = (slot) => {
        setFormData((prev) => ({
            ...prev,
            available_slots: prev.available_slots.includes(slot)
                ? prev.available_slots.filter((s) => s !== slot)
                : [...prev.available_slots, slot],
        }));
    };

    return (
        <div className="page-content">
            <div className="page-header">
                <h1><FaUserMd /> Manage Doctors</h1>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <FaPlus /> Add Doctor
                </button>
            </div>

            {loading ? (
                <div className="loading-container"><div className="loading-spinner" /></div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Specialization</th>
                                <th>Qualification</th>
                                <th>Experience</th>
                                <th>Fee</th>
                                <th>Phone</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {doctors.map((doc) => (
                                <tr key={doc._id}>
                                    <td><strong>{doc.name}</strong></td>
                                    <td><span className="spec-tag">{doc.specialization}</span></td>
                                    <td>{doc.qualification}</td>
                                    <td>{doc.experience} yrs</td>
                                    <td>₹{doc.consultation_fee}</td>
                                    <td>{doc.phone}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button className="btn btn-primary btn-sm" onClick={() => openEditModal(doc)}>
                                                <FaEdit />
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(doc._id)}>
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {doctors.length === 0 && (
                                <tr><td colSpan="7" className="empty-cell">No doctors found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingId ? 'Edit Doctor' : 'Add New Doctor'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-body">
                            {formError && <div className="alert alert-error">{formError}</div>}

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>Specialization</label>
                                    <input type="text" value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })} required />
                                </div>
                            </div>

                            {!editingId && (
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label>Password</label>
                                        <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                                    </div>
                                </div>
                            )}

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Qualification</label>
                                    <input type="text" value={formData.qualification} onChange={(e) => setFormData({ ...formData, qualification: e.target.value })} required />
                                </div>
                                <div className="form-group">
                                    <label>Experience (years)</label>
                                    <input type="number" value={formData.experience} onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })} />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone</label>
                                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Consultation Fee (₹)</label>
                                    <input type="number" value={formData.consultation_fee} onChange={(e) => setFormData({ ...formData, consultation_fee: parseFloat(e.target.value) || 0 })} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Bio</label>
                                <textarea value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} rows={2} />
                            </div>

                            <div className="form-group">
                                <label>Available Days</label>
                                <div className="toggle-grid">
                                    {ALL_DAYS.map((day) => (
                                        <button type="button" key={day} className={`toggle-btn ${formData.available_days.includes(day) ? 'active' : ''}`} onClick={() => toggleDay(day)}>
                                            {day.slice(0, 3)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Available Slots</label>
                                <div className="toggle-grid slots">
                                    {ALL_SLOTS.map((slot) => (
                                        <button type="button" key={slot} className={`toggle-btn ${formData.available_slots.includes(slot) ? 'active' : ''}`} onClick={() => toggleSlot(slot)}>
                                            {slot}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">
                                    <FaCheck /> {editingId ? 'Update' : 'Add'} Doctor
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
