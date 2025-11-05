// src/components/Healthcare/Sidebar.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './Healthcare.module.css';

const Sidebar = () => {
    const location = useLocation();

    return (
        <nav className={styles.clinicalSidebar}>
            <ul className={styles.sidebarNav}>
                <li>
                    <Link
                        to="/healthcare/appointments"
                        className={`${styles.sidebarLink} ${location.pathname === '/healthcare/appointments' ? styles.active : ''}`}
                    >
                        <span className="material-icons">event</span>
                        Appts
                    </Link>
                </li>
                <li>
                    <Link
                        to={location.pathname.includes('/consultation') ? location.pathname : '/healthcare/consultation'}
                        className={`${styles.sidebarLink} ${location.pathname.includes('/consultation') ? styles.active : ''}`}
                    >
                        <span className="material-icons">medical_services</span>
                        Consult
                    </Link>
                </li>
                <li>
                    <Link
                        to="/healthcare/lab-upload"
                        className={`${styles.sidebarLink} ${location.pathname === '/healthcare/lab-upload' ? styles.active : ''}`}
                    >
                        <span className="material-icons">upload_file</span>
                        Lab Upload
                    </Link>
                </li>
            </ul>
        </nav>
    );
};

export default Sidebar;