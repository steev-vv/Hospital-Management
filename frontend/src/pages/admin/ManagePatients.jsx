import { useState, useEffect } from 'react';
import API from '../../api';
import { FaUsers, FaEnvelope, FaPhone, FaCalendarAlt } from 'react-icons/fa';

export default function ManagePatients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        setLoading(true);
        try {
            const res = await API.get('/admin/patients');
            setPatients(res.data.patients);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-content">
            <div className="page-header">
                <h1><FaUsers /> Manage Patients</h1>
                <p>View all registered patients</p>
            </div>

            {loading ? (
                <div className="loading-container"><div className="loading-spinner" /></div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Registered On</th>
                            </tr>
                        </thead>
                        <tbody>
                            {patients.map((patient) => (
                                <tr key={patient._id}>
                                    <td><strong>{patient.name}</strong></td>
                                    <td>
                                        <span className="table-with-icon">
                                            <FaEnvelope className="table-icon" /> {patient.email}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="table-with-icon">
                                            <FaPhone className="table-icon" /> {patient.phone || 'N/A'}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="table-with-icon">
                                            <FaCalendarAlt className="table-icon" /> {patient.created_at ? new Date(patient.created_at).toLocaleDateString() : 'N/A'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {patients.length === 0 && (
                                <tr><td colSpan="4" className="empty-cell">No patients found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
