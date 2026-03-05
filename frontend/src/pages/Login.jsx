import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import { FaHospitalAlt, FaEnvelope, FaLock } from 'react-icons/fa';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await API.post('/auth/login', { email, password });
            login(res.data);

            const roleRedirects = {
                patient: '/patient',
                doctor: '/doctor',
                admin: '/admin',
            };
            navigate(roleRedirects[res.data.role] || '/');
        } catch (err) {
            setError(err.response?.data?.detail || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-left">
                    <div className="auth-branding">
                        <FaHospitalAlt className="auth-logo" />
                        <h1>SAMS</h1>
                        <p>Smart Hospital Management System</p>
                    </div>
                    <div className="auth-features">
                        <div className="feature-item">
                            <span className="feature-icon">🩺</span>
                            <span>Book appointments with top doctors</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📋</span>
                            <span>Track your medical history</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">🤖</span>
                            <span>AI-powered health assistant</span>
                        </div>
                    </div>
                </div>

                <div className="auth-right">
                    <form className="auth-form" onSubmit={handleSubmit}>
                        <h2>Welcome Back</h2>
                        <p className="auth-subtitle">Sign in to your account</p>

                        {error && <div className="alert alert-error">{error}</div>}

                        <div className="form-group">
                            <label>Email Address</label>
                            <div className="input-icon-group">
                                <FaEnvelope className="input-icon" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <div className="input-icon-group">
                                <FaLock className="input-icon" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                            {loading ? <span className="btn-spinner" /> : 'Sign In'}
                        </button>

                        <p className="auth-footer">
                            Don't have an account? <Link to="/signup">Sign Up</Link>
                        </p>

                    </form>
                </div>
            </div>
        </div>
    );
}
