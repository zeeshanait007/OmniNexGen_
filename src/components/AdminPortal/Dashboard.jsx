// components/AdminPortal/Dashboard.jsx
import React from 'react';
import styles from './AdminPortal.module.css'; // Import the CSS Module

const Dashboard = () => {
    return (
        <div className={styles.adminSection}>  {/* Use the CSS Module style */}
            <h2>Admin Dashboard</h2>
            <p>Welcome to the admin dashboard. Here, you can view key metrics and manage your organization.</p>
        </div>
    );
};

export default Dashboard;