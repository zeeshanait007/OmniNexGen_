import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Healthcare.module.css';
import HealthcareService from '../../services/HealthcareService';
import Sidebar from './Sidebar';

const LabUploadPage = () => {
    const navigate = useNavigate();
    const [consultations, setConsultations] = useState([]);
    const [selectedConsultation, setSelectedConsultation] = useState('');
    const [patientDetails, setPatientDetails] = useState(null);
    const [prescribedTests, setPrescribedTests] = useState([]);
    const [testName, setTestName] = useState('');
    const [resultsText, setResultsText] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        const fetchConsultations = async () => {
            setLoading(true);
            try {
                const allConsultations = await HealthcareService.getAllConsultations();
                const pendingConsultations = allConsultations.filter(c => c.status === 'pending' && c.tests && c.tests.length > 0);
                const consultationsWithDetails = await Promise.all(
                    pendingConsultations.map(async (consultation) => {
                        const patientData = await HealthcareService.getPatientDetails(consultation.patientId);
                        return {
                            ...consultation,
                            patientName: patientData.patient.demographics.name,
                            patientAge: patientData.patient.demographics.age,
                            patientGender: patientData.patient.demographics.gender,
                        };
                    })
                );
                setConsultations(consultationsWithDetails);
            } catch (err) {
                setError(err.message || 'Failed to load consultations.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchConsultations();
    }, []);

    const handleConsultationChange = async (e) => {
        const consultationId = e.target.value;
        setSelectedConsultation(consultationId);
        setTestName('');
        setResultsText('');
        if (consultationId) {
            try {
                const consultation = consultations.find(c => c.consultationId === consultationId);
                if (consultation) {
                    setPatientDetails({
                        name: consultation.patientName,
                        id: consultation.patientId,
                        date: consultation.date,
                        doctorName: consultation.doctorName || 'Unknown',
                        age: consultation.patientAge,
                        gender: consultation.patientGender,
                    });
                    const pendingTests = consultation.tests
                        .filter(test => !test.result || test.result === 'pending')
                        .map(test => test.test);
                    setPrescribedTests(pendingTests);
                }
            } catch (err) {
                setError(err.message || 'Failed to load patient details.');
                console.error(err);
            }
        } else {
            setPatientDetails(null);
            setPrescribedTests([]);
        }
    };

    const handleSaveResults = async () => {
        if (!selectedConsultation || !testName || !resultsText) {
            setError('Please select a consultation, test name, and enter results.');
            return;
        }

        setError(null);
        setSuccess(null);

        try {
            const response = await fetch(`http://localhost:8000/healthcare/consultations/${selectedConsultation}/test-results`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ test_name: testName, results_text: resultsText }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to save test results.');
            }

            const result = await response.json();
            setSuccess(`Successfully saved ${result.test_name} results for consultation ${selectedConsultation}.`);
            setTestName('');
            setResultsText('');

            // Refresh consultations
            const allConsultations = await HealthcareService.getAllConsultations();
            const pendingConsultations = allConsultations.filter(c => c.status === 'pending' && c.tests && c.tests.length > 0);
            const consultationsWithDetails = await Promise.all(
                pendingConsultations.map(async (consultation) => {
                    const patientData = await HealthcareService.getPatientDetails(consultation.patientId);
                    return {
                        ...consultation,
                        patientName: patientData.patient.demographics.name,
                        patientAge: patientData.patient.demographics.age,
                        patientGender: patientData.patient.demographics.gender,
                    };
                })
            );
            setConsultations(consultationsWithDetails);

            const updatedConsultation = consultationsWithDetails.find(c => c.consultationId === selectedConsultation);
            if (!updatedConsultation || !updatedConsultation.tests.some(test => !test.result || test.result === 'pending')) {
                setSelectedConsultation('');
                setPatientDetails(null);
                setPrescribedTests([]);
            } else {
                const pendingTests = updatedConsultation.tests
                    .filter(test => !test.result || test.result === 'pending')
                    .map(test => test.test);
                setPrescribedTests(pendingTests);
            }
        } catch (err) {
            setError(err.message || 'Failed to save test results.');
            console.error(err);
        }
    };

    if (loading) return <div className={`${styles.healthcareSection} ${styles.loadingState}`}>Loading consultations...</div>;
    if (error) return <div className={`${styles.healthcareSection} ${styles.errorState}`}>Error: {error}</div>;

    return (
        <div className={styles.clinicalSummaryWrapper}>
            <Sidebar />
            <div className={styles.clinicalSummaryContent}>
                <div className={`${styles.healthcareSection} ${styles.labUploadSection}`}> {/* Added class */}
                    <h2 className={styles.sectionTitle}>Lab Test Results Entry</h2>
                    <div className={styles.consultationContainer}>
                        <div className={`${styles.patientDetails} ${styles.consultationSelection}`}> {/* Added class */}
                            <h3 className={styles.subTitle}>Select Consultation</h3>
                            <label className={styles.detailLabel}>
                                <span>Pending Consultations</span>
                                <select
                                    value={selectedConsultation}
                                    onChange={handleConsultationChange}
                                    className={`${styles.inputField} ${styles.selectConsultation}`}
                                >
                                    <option value="">Select a consultation</option>
                                    {consultations.map((consultation) => (
                                        <option key={consultation.consultationId} value={consultation.consultationId}>
                                            {consultation.patientName} ({consultation.patientId}) - {consultation.doctorName} - {consultation.date}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            {patientDetails && (
                                <div className={`${styles.detailGrid} ${styles.patientInfoCard}`}> {/* Added class */}
                                    <h4 className={styles.patientInfoTitle}>Patient Information</h4> {/* Added title */}
                                    <label className={styles.detailLabel}>
                                        <span>Patient Name</span>
                                        <input type="text" value={patientDetails.name} disabled className={styles.inputField} />
                                    </label>
                                    <label className={styles.detailLabel}>
                                        <span>Patient ID</span>
                                        <input type="text" value={patientDetails.id} disabled className={styles.inputField} />
                                    </label>
                                    <label className={styles.detailLabel}>
                                        <span>Doctor</span>
                                        <input type="text" value={patientDetails.doctorName} disabled className={styles.inputField} />
                                    </label>
                                    <label className={styles.detailLabel}>
                                        <span>Consultation Date</span>
                                        <input type="text" value={patientDetails.date} disabled className={styles.inputField} />
                                    </label>
                                </div>
                            )}
                        </div>

                        <div className={styles.consultationDetails}>
                            <h3 className={styles.subTitle}>Enter Test Results</h3>
                            <div className={styles.testsForm}>
                                <label className={styles.detailLabel}>
                                    <span>Test Name</span>
                                    <select
                                        value={testName}
                                        onChange={(e) => setTestName(e.target.value)}
                                        className={`${styles.inputField} ${styles.required}`}
                                    >
                                        <option value="">Select a test</option>
                                        {prescribedTests.map((test) => (
                                            <option key={test} value={test}>
                                                {test}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className={styles.detailLabel}>
                                    <span>Test Results</span>
                                    <textarea
                                        value={resultsText}
                                        onChange={(e) => setResultsText(e.target.value)}
                                        placeholder="Enter test results here (e.g., Hemoglobin: 12.5 g/dL, WBC: 10,200 /µL)"
                                        className={`${styles.enhancedTextarea} ${styles.required}`}
                                    />
                                </label>
                                <button onClick={handleSaveResults} className={styles.uploadBtn}>
                                    Save Results
                                </button>
                            </div>
                            {success && <div className={styles.successMessage}>{success}</div>}
                            {error && <div className={styles.errorMessage}>{error}</div>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LabUploadPage;
