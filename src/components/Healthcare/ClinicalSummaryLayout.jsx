// src/components/Healthcare/ClinicalSummaryLayout.jsx
import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './Healthcare.module.css';

const ClinicalSummaryLayout = ({ children }) => {
    const location = useLocation();
    const isConsultationPage = location.pathname.includes('/consultation');

    useEffect(() => {
        console.log('ClinicalSummaryLayout rendered - Current Path:', location.pathname);
        console.log('Is Consultation Page:', isConsultationPage);
        const sidebar = document.querySelector(`.${styles.clinicalSidebar}`);
        if (sidebar) {
            console.log('Sidebar element found:', sidebar);
            const computedStyles = window.getComputedStyle(sidebar);
            console.log('Sidebar display:', computedStyles.display);
            console.log('Sidebar visibility:', computedStyles.visibility);
            console.log('Sidebar position:', computedStyles.position);
            console.log('Sidebar left:', computedStyles.left);
        } else {
            console.log('Sidebar element NOT found');
        }
    }, [location.pathname]);

    return (
        <div className={styles.clinicalSummaryWrapper}>
            <nav className={styles.clinicalSidebar}>
                <ul className={styles.sidebarNav}>
                    <li>
                        <Link
                            to="/healthcare/clinical-summary"
                            className={`${styles.sidebarLink} ${
                                !isConsultationPage ? styles.active : ''
                            }`}
                        >
                            <span className="material-icons">event</span>
                            <span>Appointments</span>
                        </Link>
                    </li>
                    <li>
                        <Link
                            to={isConsultationPage ? location.pathname : '#'}
                            className={`${styles.sidebarLink} ${
                                isConsultationPage ? styles.active : styles.disabled
                            }`}
                            onClick={(e) => {
                                if (!isConsultationPage) {
                                    e.preventDefault();
                                    alert('Please select a patient from Appointments to start a consultation.');
                                }
                            }}
                        >
                            <span className="material-icons">medical_services</span>
                            <span>Consultation</span>
                        </Link>
                    </li>
                </ul>
            </nav>
            <div className={styles.clinicalSummaryContent}>
                {children}
            </div>
        </div>
    );
};

export default ClinicalSummaryLayout;