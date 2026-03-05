import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api';
import { FaCalendarPlus, FaUserMd, FaCalendarAlt, FaClock, FaNotesMedical } from 'react-icons/fa';

export default function BookAppointment() {
    const [specializations, setSpecializations] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [formData, setFormData] = useState({
        specialization: '',
        doctor_id: '',
        date: '',
        time_slot: '',
        reason: '',
    });
    const [loading, setLoading] = useState(false);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchSpecializations();
    }, []);

    useEffect(() => {
        if (formData.specialization) {
            fetchDoctors(formData.specialization);
        }
    }, [formData.specialization]);

    useEffect(() => {
        if (formData.doctor_id && formData.date) {
            fetchAvailableSlots();
        }
    }, [formData.doctor_id, formData.date]);

    const fetchSpecializations = async () => {
        try {
            const res = await API.get('/specializations');
            setSpecializations(res.data.specializations);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchDoctors = async (spec) => {
        try {
            const res = await API.get('/doctors', { params: { specialization: spec } });
            setDoctors(res.data.doctors);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchAvailableSlots = async () => {
        setSlotsLoading(true);
        try {
            const res = await API.get(`/doctors/${formData.doctor_id}/available-slots`, {
                params: { date: formData.date },
            });
            setAvailableSlots(res.data.available_slots);
        } catch (err) {
            console.error(err);
            setAvailableSlots([]);
        } finally {
            setSlotsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => {
            const updated = { ...prev, [name]: value };
            if (name === 'specialization') {
                updated.doctor_id = '';
                updated.date = '';
                updated.time_slot = '';
            }
            if (name === 'doctor_id') {
                updated.date = '';
                updated.time_slot = '';
            }
            if (name === 'date') {
                updated.time_slot = '';
            }
            return updated;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await API.post('/appointments', {
                doctor_id: formData.doctor_id,
                date: formData.date,
                time_slot: formData.time_slot,
                reason: formData.reason,
            });
            setSuccess('Appointment booked successfully! 🎉');
            setTimeout(() => navigate('/patient/appointments'), 2000);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to book appointment');
        } finally {
            setLoading(false);
        }
    };

    // Get today's date as minimum selectable date
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="page-content">
            <div className="page-header">
                <h1><FaCalendarPlus /> Book Appointment</h1>
                <p>Schedule a new appointment with a doctor</p>
            </div>

            <div className="booking-form-container">
                <form className="booking-form" onSubmit={handleSubmit}>
                    {success && <div className="alert alert-success">{success}</div>}
                    {error && <div className="alert alert-error">{error}</div>}

                    {/* Step 1: Specialization */}
                    <div className="form-step">
                        <div className="step-header">
                            <span className="step-number">1</span>
                            <h3>Select Specialization</h3>
                        </div>
                        <div className="form-group">
                            <select
                                name="specialization"
                                value={formData.specialization}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose a specialization...</option>
                                {specializations.map((spec) => (
                                    <option key={spec} value={spec}>{spec}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Step 2: Doctor */}
                    {formData.specialization && (
                        <div className="form-step">
                            <div className="step-header">
                                <span className="step-number">2</span>
                                <h3>Select Doctor</h3>
                            </div>
                            <div className="doctor-selection">
                                {doctors.map((doc) => (
                                    <label
                                        key={doc._id}
                                        className={`doctor-option ${formData.doctor_id === doc._id ? 'selected' : ''}`}
                                    >
                                        <input
                                            type="radio"
                                            name="doctor_id"
                                            value={doc._id}
                                            checked={formData.doctor_id === doc._id}
                                            onChange={handleChange}
                                        />
                                        <div className="doctor-option-info">
                                            <span className="doc-avatar">
                                                <FaUserMd />
                                            </span>
                                            <div>
                                                <strong>{doc.name}</strong>
                                                <small>{doc.qualification} • {doc.experience} yrs • ₹{doc.consultation_fee}</small>
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 3: Date */}
                    {formData.doctor_id && (
                        <div className="form-step">
                            <div className="step-header">
                                <span className="step-number">3</span>
                                <h3>Select Date</h3>
                            </div>
                            <div className="form-group">
                                <div className="input-icon-group">
                                    <FaCalendarAlt className="input-icon" />
                                    <input
                                        type="date"
                                        name="date"
                                        value={formData.date}
                                        onChange={handleChange}
                                        min={today}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 4: Time Slot */}
                    {formData.date && (
                        <div className="form-step">
                            <div className="step-header">
                                <span className="step-number">4</span>
                                <h3>Select Time Slot</h3>
                            </div>
                            {slotsLoading ? (
                                <div className="loading-container small"><div className="loading-spinner" /></div>
                            ) : availableSlots.length > 0 ? (
                                <div className="time-slots-grid">
                                    {availableSlots.map((slot) => (
                                        <button
                                            key={slot}
                                            type="button"
                                            className={`time-slot-btn ${formData.time_slot === slot ? 'selected' : ''}`}
                                            onClick={() => setFormData((prev) => ({ ...prev, time_slot: slot }))}
                                        >
                                            <FaClock /> {slot}
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state small">
                                    <p>No available slots for this date. Please pick another date.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 5: Reason */}
                    {formData.time_slot && (
                        <div className="form-step">
                            <div className="step-header">
                                <span className="step-number">5</span>
                                <h3>Reason (Optional)</h3>
                            </div>
                            <div className="form-group">
                                <div className="input-icon-group">
                                    <FaNotesMedical className="input-icon" />
                                    <textarea
                                        name="reason"
                                        value={formData.reason}
                                        onChange={handleChange}
                                        placeholder="Describe your symptoms or reason for visit..."
                                        rows={3}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {formData.time_slot && (
                        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                            {loading ? <span className="btn-spinner" /> : '📅 Confirm Booking'}
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
}
