// src/components/Healthcare/AppointmentPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Healthcare.module.css';
import HealthcareService from '../../services/HealthcareService';
import Sidebar from './Sidebar';

const AppointmentPage = () => {
    const today = '2025-03-25';
    const [selectedDate, setSelectedDate] = useState(today);
    const [upcomingAppointments, setUpcomingAppointments] = useState([]);
    const [completedAppointments, setCompletedAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAppointments = async () => {
            setLoading(true);
            try {
                const allAppointments = await HealthcareService.getAllAppointments();
                const filteredAppointments = allAppointments.filter(appt => appt.date === selectedDate)
                setUpcomingAppointments(filteredAppointments.filter(appt => appt.status !== 'completed'));
                setCompletedAppointments(filteredAppointments.filter(appt => appt.status === 'completed'));
            } catch (err) {
                setError(err.message || 'Failed to load appointments.');
            } finally {
                setLoading(false);
            }
        };
        fetchAppointments();
    }, [selectedDate]);

    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
    };

    const handleStartConsultation = async (appointment) => {
        const consultationData = {
            patientId: appointment.patientId,
            patientName: appointment.patientName,
            issue: appointment.issue,
            date: appointment.date,
            time: appointment.time,
            department: appointment.department,
            startTime: new Date().toISOString(),
            consultationId: `consult_${Date.now()}`
        };
        try {
            const response = await HealthcareService.saveConsultation(consultationData);
            navigate(`/healthcare/consultation/${response.consultation_id}`, { state: { appointment } });
        } catch (err) {
            setError(err.message || 'Failed to start consultation.');
        }
    };

    const handleResumeConsultation = (appointment) => {
        navigate(`/healthcare/consultation/${appointment.consultationId}`, { state: { appointment } });
    };

    const handleViewConsultation = (appointment) => {
        navigate(`/healthcare/consultation/${appointment.consultationId}`, { state: { appointment } });
    };

    if (loading) return <div className={`${styles.healthcareSection} ${styles.loadingState}`}>Loading appointments...</div>;
    if (error) return <div className={`${styles.healthcareSection} ${styles.errorState}`}>Error: {error}</div>;

    return (
        <div className={styles.clinicalSummaryWrapper}>
            <Sidebar />
            <div className={styles.clinicalSummaryContent}>
                <div className={styles.healthcareSection}>
                    <h2 className={styles.sectionTitle}>Appointments</h2>
                    <div className={styles.appointmentContainer}>
                         {/* Calendar Section */}
                        <div className={styles.calendarSection}>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={handleDateChange}
                                className={styles.datePicker}
                            />
                        </div>
                       {/* NEW: flex container to place sections side by side */}
                        <div className={styles.appointmentsContent}>

                            {/* Upcoming Appointments Section */}
                            <div className={styles.upcomingAppointmentsSection}>
                                <h3 className={styles.subTitle}>Upcoming</h3>
                                {upcomingAppointments.length === 0 ? (
                                    <p>No upcoming appointments for this date.</p>
                                ) : (
                                    upcomingAppointments.map((appt) => (
                                        <div key={appt.id} className={styles.appointmentItem}>
                                            <div>
                                                <strong>{appt.patientName}</strong> - {appt.issue}
                                                <br />
                                                {appt.date} {appt.time}
                                                {appt.consultationId && <span> (Consultation: {appt.consultationId})</span>}
                                            </div>
                                            {appt.consultationId ? (
                                                <button
                                                    onClick={() => handleResumeConsultation(appt)}
                                                    className={styles.resumeConsultationBtn}
                                                >
                                                    Resume
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleStartConsultation(appt)}
                                                    className={styles.startConsultationBtn}
                                                >
                                                    Start
                                                </button>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Completed Consultations Section */}
                            <div className={styles.completedConsultationsSection}>
                                <h3 className={styles.subTitle}>Past Consultations</h3>
                                {completedAppointments.length === 0 ? (
                                    <p>No completed consultations for this date.</p>
                                ) : (
                                    completedAppointments.map((appt) => (
                                        <div key={appt.id} className={styles.appointmentItem}>
                                            <div>
                                                <strong>{appt.patientName}</strong> - {appt.issue}
                                                <br />
                                                {appt.date} {appt.time}
                                                <span> (Consultation Completed)</span>
                                            </div>
                                            <button
                                                onClick={() => handleViewConsultation(appt)}
                                                className={styles.viewConsultationBtn}
                                            >
                                                View
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                         </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppointmentPage;