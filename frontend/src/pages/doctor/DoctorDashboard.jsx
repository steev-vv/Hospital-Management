import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api';
import { FaCalendarCheck, FaClipboardList, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

export default function DoctorDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ total: 0, upcoming: 0, completed: 0, noShow: 0 });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await API.get('/doctor/appointments');
            const appts = res.data.appointments;
            const today = new Date().toISOString().split('T')[0];
            setStats({
                total: appts.length,
                upcoming: appts.filter((a) => a.date >= today && ['pending', 'confirmed'].includes(a.status)).length,
                completed: appts.filter((a) => a.status === 'completed').length,
                noShow: appts.filter((a) => a.status === 'no-show').length,
            });
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Welcome, {user?.name} 🩺</h1>
                    <p>Manage your appointments and patient schedule</p>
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
                <div className="stat-card stat-card-green">
                    <div className="stat-icon"><FaCalendarCheck /></div>
                    <div className="stat-info">
                        <h3>{stats.upcoming}</h3>
                        <p>Upcoming</p>
                    </div>
                </div>
                <div className="stat-card stat-card-purple">
                    <div className="stat-icon"><FaCheckCircle /></div>
                    <div className="stat-info">
                        <h3>{stats.completed}</h3>
                        <p>Completed</p>
                    </div>
                </div>
                <div className="stat-card stat-card-red">
                    <div className="stat-icon"><FaTimesCircle /></div>
                    <div className="stat-info">
                        <h3>{stats.noShow}</h3>
                        <p>No-Show</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
