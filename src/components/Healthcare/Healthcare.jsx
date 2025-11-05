// src/components/Healthcare/Healthcare.jsx
import React from 'react';
import { Route, Routes } from 'react-router-dom';
import UseCaseSelectionPage from './UseCaseSelectionPage';
import AppointmentPage from './AppointmentPage';
import ConsultationPage from './ConsultationPage';
import ClinicalSummaryLayout from './ClinicalSummaryLayout';

const Healthcare = ({ user }) => {
    console.log('Healthcare.jsx rendered - Current Routes Setup');

    return (
        <Routes>
            <Route path="/" element={<UseCaseSelectionPage />} />
            <Route
                path="/clinical-summary"
                element={
                    <ClinicalSummaryLayout>
                        <AppointmentPage />
                    </ClinicalSummaryLayout>
                }
            />
            <Route
                path="/consultation/:patientId"
                element={
                    <ClinicalSummaryLayout>
                        <ConsultationPage />
                    </ClinicalSummaryLayout>
                }
            />
            <Route path="/patient-monitoring" element={<div>Patient Monitoring Page (To be implemented)</div>} />
        </Routes>
    );
};

export default Healthcare;