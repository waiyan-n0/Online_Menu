import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const decodeJwtPayload = (token) => {
    try {
        const base64Url = token.split('.')[1];
        if (!base64Url) return null;
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
        return JSON.parse(jsonPayload);
    } catch(err) {
        console.log('error decoding jwt payload: ',err);
        return null;
    }
};

const ProtectedRoute = ({ children }) => {
    const location = useLocation();
    const token = localStorage.getItem('adminToken');
    const payload = token ? decodeJwtPayload(token) : null;
    const isExpired = payload?.exp ? payload.exp * 1000 <= Date.now() : false;

    if (!token || !payload || payload.role !== 'superAdmin' || isExpired) {
        localStorage.removeItem('adminToken');
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;