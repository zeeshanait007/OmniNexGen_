// components/Auth/Logout.jsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthService from '../../services/AuthService';

const Logout = ({ onLogout }) => {
    const navigate = useNavigate();

    useEffect(() => {
        AuthService.logout();  // Clear user data
        onLogout();            // Notify App component
        navigate('/login');     // Redirect to login page
    }, [navigate, onLogout]);

    return <p>Logging out...</p>;
};

export default Logout;