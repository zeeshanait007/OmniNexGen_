import React, { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Dashboard from './Dashboard';
import UserManagement from './UserManagement';
import DataSourceSetup from './DataSourceSetup';
import ManageUseCases from './ManageUseCases';
import SetupUseCase from './SetupUseCase';
import styles from './AdminPortal.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faTimes } from '@fortawesome/free-solid-svg-icons';

const AdminPortal = ({ user }) => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

    const toggleSidebar = () => {
        setIsSidebarCollapsed(!isSidebarCollapsed);
    };

    return (
        <div className={styles.adminPortal}>
            <nav className={`${styles.sidebar} ${isSidebarCollapsed ? styles.sidebarCollapsed : ''}`}>
                <div className={styles.sidebarHeader}>
                    <button className={styles.toggleButton} onClick={toggleSidebar}>
                        <FontAwesomeIcon icon={isSidebarCollapsed ? faBars : faTimes} />
                    </button>
                    {!isSidebarCollapsed && <span>OmniNexGen</span>}
                </div>
                {!isSidebarCollapsed && (
                    <ul className={styles.sidebarNav}>
                        <li><Link to="dashboard" className={styles.sidebarLink}>Dashboard</Link></li>
                        <li><Link to="manage-use-cases" className={styles.sidebarLink}>Manage Use Cases</Link></li>
                        <li><Link to="data-source-setup" className={styles.sidebarLink}>Data Source Setup</Link></li>
                        <li><Link to="user-management" className={styles.sidebarLink}>User Management</Link></li>
                    </ul>
                )}
            </nav>

            <div className={`${styles.adminContent} ${isSidebarCollapsed ? styles.adminContentExpanded : ''}`}>
                <Routes>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="user-management" element={<UserManagement />} />
                    <Route path="data-source-setup" element={<DataSourceSetup />} />
                    <Route path="manage-use-cases" element={<ManageUseCases />} />
                    <Route path="setup-use-case/:sector/:useCaseName" element={<SetupUseCase />} />
                </Routes>
            </div>
        </div>
    );
};

export default AdminPortal;