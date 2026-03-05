import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRole }) {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && user?.role !== allowedRole) {
        // Redirect to the user's own portal
        const roleRedirects = {
            patient: '/patient',
            doctor: '/doctor',
            admin: '/admin',
        };
        return <Navigate to={roleRedirects[user?.role] || '/login'} replace />;
    }

    return children;
}
