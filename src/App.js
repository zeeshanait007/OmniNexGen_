// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter, Route, Routes, Navigate, Link } from 'react-router-dom';
import Login from './components/Auth/Login';
import Logout from './components/Auth/Logout';
import LandingPage from './components/LandingPage/LandingPage';
import AdminPortal from './components/AdminPortal/AdminPortal';
import Healthcare from './components/Healthcare/Healthcare';
import LabUploadPage from './components/Healthcare/LabUploadPage';
import AppointmentPage from './components/Healthcare/AppointmentPage'; // Add this import
import ConsultationPage from './components/Healthcare/ConsultationPage';
import Profile from './components/Profile/Profile';
import './App.css';
import AuthService from './services/AuthService';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        const storedUser = AuthService.getCurrentUser();
        if (storedUser) {
            setIsLoggedIn(true);
            setUser(storedUser);
        }
        setIsClient(true);
    }, []);

    const handleLogin = (userData) => {
        AuthService.login(userData);
        setIsLoggedIn(true);
        setUser(userData);
    };

    const handleLogout = () => {
        AuthService.logout();
        setIsLoggedIn(false);
        setUser(null);
    };

    return (
        <div className="app">
            {isClient ? (
                <BrowserRouter>
                    <header className="app-header">
                        <Link to="/" className="app-logo">OmniNexGen</Link>
                        <nav className="app-nav">
                            {isLoggedIn ? (
                                <>
                                    <Link to="/">Home</Link>
                                    {user?.role === 'admin' && (
                                        <Link to="/admin">Admin Portal</Link>
                                    )}
                                    <Link to="/profile">Profile</Link>
                                    <Link to="/logout">Logout</Link>
                                </>
                            ) : (
                                <>
                                    <Link to="/login">Login</Link>
                                </>
                            )}
                        </nav>
                    </header>
                    <Routes>
                        <Route path="/login" element={!isLoggedIn ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
                        <Route path="/logout" element={<Logout onLogout={handleLogout} />} />
                        <Route path="/" element={isLoggedIn ? <LandingPage user={user} /> : <Navigate to="/login" />} />
                        <Route path="/admin/*" element={isLoggedIn && user?.role === 'admin' ? <AdminPortal user={user} /> : <Navigate to="/" />} />
                        <Route path="/healthcare" element={isLoggedIn ? <Healthcare user={user} /> : <Navigate to="/login" />} />
                        <Route path="/healthcare/appointments" element={isLoggedIn ? <AppointmentPage /> : <Navigate to="/login" />} />
                        <Route path="/healthcare/consultation/:consultationId" element={isLoggedIn ? <ConsultationPage /> : <Navigate to="/login" />} />
                        <Route path="/healthcare/*" element={isLoggedIn ? <Healthcare user={user} /> : <Navigate to="/login" />} />
                        <Route path="/healthcare/lab-upload" element={<LabUploadPage />} />
                        <Route path="/profile" element={isLoggedIn ? <Profile user={user} /> : <Navigate to="/login" />} />
                    </Routes>
                </BrowserRouter>
            ) : null}
        </div>
    );
}

export default App;