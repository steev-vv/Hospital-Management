import { useState, useEffect } from 'react';
import API from '../../api';
import { FaUserMd, FaStethoscope, FaGraduationCap, FaBriefcase, FaRupeeSign } from 'react-icons/fa';

export default function BrowseDoctors() {
    const [doctors, setDoctors] = useState([]);
    const [specializations, setSpecializations] = useState([]);
    const [selectedSpec, setSelectedSpec] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSpecializations();
        fetchDoctors();
    }, []);

    const fetchSpecializations = async () => {
        try {
            const res = await API.get('/specializations');
            setSpecializations(res.data.specializations);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchDoctors = async (spec = '') => {
        setLoading(true);
        try {
            const params = spec ? { specialization: spec } : {};
            const res = await API.get('/doctors', { params });
            setDoctors(res.data.doctors);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = (spec) => {
        setSelectedSpec(spec);
        fetchDoctors(spec);
    };

    return (
        <div className="page-content">
            <div className="page-header">
                <h1><FaUserMd /> Browse Doctors</h1>
                <p>Find the right doctor for your needs</p>
            </div>

            <div className="filter-bar">
                <button
                    className={`filter-chip ${selectedSpec === '' ? 'active' : ''}`}
                    onClick={() => handleFilter('')}
                >
                    All
                </button>
                {specializations.map((spec) => (
                    <button
                        key={spec}
                        className={`filter-chip ${selectedSpec === spec ? 'active' : ''}`}
                        onClick={() => handleFilter(spec)}
                    >
                        {spec}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="loading-container"><div className="loading-spinner" /></div>
            ) : (
                <div className="doctors-grid">
                    {doctors.map((doctor) => (
                        <div key={doctor._id} className="doctor-card">
                            <div className="doctor-avatar">
                                {doctor.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                            </div>
                            <h3>{doctor.name}</h3>
                            <span className="doctor-spec">
                                <FaStethoscope /> {doctor.specialization}
                            </span>
                            <div className="doctor-details">
                                <div className="detail-item">
                                    <FaGraduationCap />
                                    <span>{doctor.qualification}</span>
                                </div>
                                <div className="detail-item">
                                    <FaBriefcase />
                                    <span>{doctor.experience} years exp.</span>
                                </div>
                                <div className="detail-item">
                                    <FaRupeeSign />
                                    <span>₹{doctor.consultation_fee}</span>
                                </div>
                            </div>
                            <p className="doctor-bio">{doctor.bio}</p>
                            <div className="doctor-days">
                                {doctor.available_days?.map((day) => (
                                    <span key={day} className="day-tag">{day.slice(0, 3)}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                    {doctors.length === 0 && (
                        <div className="empty-state">
                            <p>No doctors found for the selected specialization.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
