import { useState, useEffect } from 'react';
import API from '../../api';
import { FaChartPie, FaUserInjured, FaUserMd, FaCalendarCheck, FaHourglassHalf, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await API.get('/admin/dashboard');
            setStats(res.data.stats);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading-container"><div className="loading-spinner" /></div>;
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Admin Dashboard 🏥</h1>
                    <p>Overview of hospital management system</p>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card stat-card-blue">
                    <div className="stat-icon"><FaUserInjured /></div>
                    <div className="stat-info">
                        <h3>{stats?.total_patients || 0}</h3>
                        <p>Total Patients</p>
                    </div>
                </div>
                <div className="stat-card stat-card-green">
                    <div className="stat-icon"><FaUserMd /></div>
                    <div className="stat-info">
                        <h3>{stats?.total_doctors || 0}</h3>
                        <p>Total Doctors</p>
                    </div>
                </div>
                <div className="stat-card stat-card-purple">
                    <div className="stat-icon"><FaCalendarCheck /></div>
                    <div className="stat-info">
                        <h3>{stats?.total_appointments || 0}</h3>
                        <p>Total Appointments</p>
                    </div>
                </div>
                <div className="stat-card stat-card-yellow">
                    <div className="stat-icon"><FaHourglassHalf /></div>
                    <div className="stat-info">
                        <h3>{stats?.pending || 0}</h3>
                        <p>Pending</p>
                    </div>
                </div>
            </div>

            <div className="stats-grid" style={{ marginTop: '1rem' }}>
                <div className="stat-card stat-card-teal">
                    <div className="stat-icon"><FaCheckCircle /></div>
                    <div className="stat-info">
                        <h3>{stats?.confirmed || 0}</h3>
                        <p>Confirmed</p>
                    </div>
                </div>
                <div className="stat-card stat-card-indigo">
                    <div className="stat-icon"><FaCheckCircle /></div>
                    <div className="stat-info">
                        <h3>{stats?.completed || 0}</h3>
                        <p>Completed</p>
                    </div>
                </div>
                <div className="stat-card stat-card-red">
                    <div className="stat-icon"><FaTimesCircle /></div>
                    <div className="stat-info">
                        <h3>{stats?.cancelled || 0}</h3>
                        <p>Cancelled</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
