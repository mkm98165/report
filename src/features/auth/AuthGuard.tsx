import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getAccessToken, getUser } from '@/lib/storage';
import { AUTH_LOGIN } from '@/config/routePaths';

interface AuthGuardProps {
    allowedRoles?: string[];
}

const AuthGuard: React.FC<AuthGuardProps> = ({ allowedRoles }) => {
    const token = getAccessToken();
    const user = getUser();

    if (!token || !user) {
        return <Navigate to={AUTH_LOGIN} replace />;
    }

    if (allowedRoles && allowedRoles.length > 0) {
        if (!allowedRoles.includes(user.role)) {
            // Unauthorized - redirect to a safe default or show unauthorized page
            // For now, redirect to login which might seem confusing but prevents access
            // Ideally, we should have an Unauthorized page
            console.warn(`User role ${user.role} not authorized for this route. Allowed: ${allowedRoles}`);
            return <div className="p-8 text-center text-red-500">Unauthorized Access</div>;
        }
    }

    return <Outlet />;
};

export default AuthGuard;
