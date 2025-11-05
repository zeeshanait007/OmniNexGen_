import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import styles from './Healthcare.module.css';
import HealthcareService from '../../services/HealthcareService';
import Sidebar from './Sidebar';
import html2pdf from 'html2pdf.js';
import { jsPDF } from 'jspdf';

const ConsultationPage = () => {
    const { consultationId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const appointment = location.state?.appointment || {};
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [symptoms, setSymptoms] = useState('');
    const [doctorComments, setDoctorComments] = useState('');
    const [medication, setMedication] = useState('');
    const [dosage, setDosage] = useState('');
    const [medicationsList, setMedicationsList] = useState([]);
    const [test, setTest] = useState('');
    const [testsList, setTestsList] = useState([]);
    const [testSuggestions, setTestSuggestions] = useState([]);
    const [medicationSuggestions, setMedicationSuggestions] = useState([]);
    const [nextStepsSuggestions, setNextStepsSuggestions] = useState([]);
    const [summaryType, setSummaryType] = useState('Discharge');
    const [clinicalSummary, setClinicalSummary] = useState('');
    const [isSummaryOpen, setIsSummaryOpen] = useState(false);
    const [isListeningSymptoms, setIsListeningSymptoms] = useState(false);
    const [isListeningComments, setIsListeningComments] = useState(false);
    const [status, setStatus] = useState('pending');
    const [doctorName, setDoctorName] = useState('');
    const [departmentConfig, setDepartmentConfig] = useState([]);
    const [customFields, setCustomFields] = useState({});
    const [aiSuggestions, setAiSuggestions] = useState([]);
    const [treatmentHistory, setTreatmentHistory] = useState([]);
    const availableTests = [
        'X-Ray', 'MRI', 'Blood Test', 'Platelet Count', 'ECG', 'Ultrasound', 'CT Scan',
        'HbA1c', 'Fasting Blood Glucose', 'Lipid Profile', 'Nerve Conduction Study'
    ];
    const availableMedications = [
        'Ibuprofen', 'Paracetamol', 'Amoxicillin', 'Metformin', 'Insulin Glargine', 'Lisinopril'
    ];

    // Q&A state
    const [qaList, setQaList] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [currentAnswer, setCurrentAnswer] = useState('');
    const [expandedQa, setExpandedQa] = useState(null);
    const [isQaEnabled, setIsQaEnabled] = useState(false);
    const [suggestedQuestions, setSuggestedQuestions] = useState([]);

    const diabetesQuestions = [
        "How have you been feeling recently? Any excessive thirst, hunger, or urination?",
        "Have you had any episodes of low or high blood sugar recently?",
        "How often do you check your blood sugar at home, and what are the usual readings?",
        "Are you taking your medications as prescribed? Any side effects?",
        "What does your diet look like? How many carbs do you eat per meal?",
        "Any numbness or tingling in your hands or feet?",
        "Have you noticed changes in your vision?"
    ];

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const patientId = appointment.patientId;
                if (!patientId) throw new Error('No patient ID provided');
                const patientData = await HealthcareService.getPatientDetails(patientId);
                const ehrData = await HealthcareService.getEHR(patientId);
                const history = await HealthcareService.getTreatmentHistory(patientId);
                setPatient({
                    name: appointment.patientName || patientData.patient.demographics.name,
                    department: appointment.department || 'Unknown',
                    age: patientData.patient.demographics.age || '',
                    gender: patientData.patient.demographics.gender || '',
                    weight: patientData.patient.demographics.weight || 'Unknown',
                    rangeOfMotion: patientData.patient.demographics.rangeOfMotion || 'Not assessed',
                    xrayResults: patientData.patient.demographics.xrayResults || 'No X-ray results'
                });
                setTreatmentHistory(history || []);
                const department = appointment.department || 'default';
                const config = await HealthcareService.getDepartmentConfiguration(department);
                setDepartmentConfig(config);
                setCustomFields(Object.fromEntries(config.map(field => [field.name, customFields[field.name] || ''])));

                // Ensure doctor name is properly set
                const fetchedDoctorName = appointment.doctorName || patientData.doctorName || 'Dr. Maxine Chan';
                setDoctorName(fetchedDoctorName);

                // Set suggested questions based on department or symptoms
                if (appointment.department === 'Endocrinology' || symptoms.toLowerCase().includes('diabetes')) {
                    setSuggestedQuestions(diabetesQuestions);
                } else {
                    setSuggestedQuestions([
                        "What symptoms have you been experiencing recently?",
                        "How long have these symptoms been present?",
                        "Have you had any recent injuries or illnesses?",
                        "Are you currently taking any medications?",
                        "Do you have any known allergies?"
                    ]);
                }

                if (consultationId) {
                    const consultation = await HealthcareService.getConsultation(consultationId);
                    setSymptoms(consultation.symptoms || '');
                    setDoctorComments(consultation.doctorComments || '');
                    setMedicationsList(consultation.prescription || []);
                    setTestsList(consultation.tests || []);
                    setSummaryType(consultation.summaryType || 'Discharge');
                    setClinicalSummary(consultation.clinicalSummary || '');
                    setStatus(consultation.status || 'pending');
                    setDoctorName(consultation.doctorName || fetchedDoctorName);
                    setCustomFields(consultation.customFields || {});
                    setQaList(consultation.qaList || []);
                }
            } catch (err) {
                setError(err.message || 'Failed to load data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [appointment, consultationId, symptoms]);

    useEffect(() => {
        suggestTestsAndDiagnoses(symptoms);
    }, [symptoms, treatmentHistory]);

    const suggestTestsAndDiagnoses = async (symptomsText) => {
        console.log('Symptoms entered:', symptomsText);
        const lowerSymptoms = symptomsText.toLowerCase();
        let testSuggestions = [];
        let medicationSuggestions = [];
        let nextStepsSuggestions = [];
        let insights = [];

        if (lowerSymptoms.includes('pain') || lowerSymptoms.includes('joint') || lowerSymptoms.includes('knee')) {
            testSuggestions.push('X-Ray', 'MRI');
            medicationSuggestions.push({ name: 'Ibuprofen', dosage: '400mg every 8 hours as needed', reason: 'To manage pain and inflammation in joints.' });
            nextStepsSuggestions.push('Rest and ice application');
        }
        if (lowerSymptoms.includes('fever') || lowerSymptoms.includes('fatigue')) {
            testSuggestions.push('Blood Test', 'Platelet Count');
            medicationSuggestions.push({ name: 'Paracetamol', dosage: '500mg every 6 hours as needed', reason: 'To reduce fever and alleviate fatigue-related discomfort.' });
            nextStepsSuggestions.push('Hydration and rest');
        }
        if (lowerSymptoms.includes('chest') || lowerSymptoms.includes('heart')) {
            testSuggestions.push('ECG', 'CT Scan');
            nextStepsSuggestions.push('Referral to cardiologist');
        }

        // Enhanced diabetes-specific insights and prescriptions
        if (appointment.department === 'Endocrinology' && treatmentHistory.length > 0) {
            const hbA1cHistory = treatmentHistory.map(h => {
                const hbA1cTest = h.tests?.find(t => t.test === 'HbA1c');
                return hbA1cTest ? parseFloat(hbA1cTest.result) : null;
            }).filter(v => v !== null);

            if (hbA1cHistory.length > 0) {
                const latestHbA1c = hbA1cHistory[hbA1cHistory.length - 1];
                const trend = hbA1cHistory[hbA1cHistory.length - 1] - hbA1cHistory[0];
                const avgHbA1c = hbA1cHistory.reduce((a, b) => a + b, 0) / hbA1cHistory.length;

                testSuggestions.push('HbA1c', 'Fasting Blood Glucose', 'Lipid Profile');
                nextStepsSuggestions.push('Schedule annual eye exam', 'Perform foot screening at next visit');

                if (latestHbA1c > 8.0) {
                    insights.push(
                        `Latest HbA1c (${latestHbA1c}%) suggests poor glycemic control over the past 2-3 months. Current levels exceed the recommended target (<7%). Consider initiating insulin therapy (e.g., Insulin Glargine) and reviewing medication adherence.`
                    );
                    medicationSuggestions.push({
                        name: 'Insulin Glargine',
                        dosage: '10 units subcutaneously at bedtime, adjust based on fasting glucose levels',
                        reason: 'To improve long-term glycemic control in patients with HbA1c >8%.'
                    });
                    medicationSuggestions.push({
                        name: 'Metformin',
                        dosage: '500mg twice daily with meals, increase to 1000mg twice daily if tolerated',
                        reason: 'To enhance insulin sensitivity and reduce hepatic glucose production.'
                    });
                } else if (latestHbA1c > 7.0) {
                    insights.push(
                        `HbA1c (${latestHbA1c}%) is above the target range (<7%) for optimal diabetes management. Patient may benefit from intensified lifestyle modifications, including a low-carb diet and increased physical activity (30 min/day, 5 days/week).`
                    );
                    medicationSuggestions.push({
                        name: 'Metformin',
                        dosage: '500mg twice daily with meals',
                        reason: 'To improve glycemic control and support lifestyle changes in patients with HbA1c >7%.'
                    });
                } else {
                    insights.push(
                        `HbA1c (${latestHbA1c}%) indicates good glycemic control within the target range (<7%). Current treatment plan is effective; recommend maintaining regimen and monitoring for any new symptoms.`
                    );
                }

                if (trend > 0.5) {
                    insights.push(
                        `HbA1c has increased by ${trend.toFixed(1)}% since initial measurement, indicating a worsening trend. Review dietary habits, medication compliance, and potential stressors affecting glucose levels.`
                    );
                } else if (trend < -0.5) {
                    insights.push(
                        `HbA1c has decreased by ${Math.abs(trend).toFixed(1)}% since initial measurement, reflecting improved control. Patient is responding well to current interventions; reinforce positive behaviors.`
                    );
                }

                insights.push(
                    `Average HbA1c over ${hbA1cHistory.length} visits is ${avgHbA1c.toFixed(1)}%. This provides a long-term view of glucose management and can guide future adjustments.`
                );
            }

            if (lowerSymptoms.includes('numbness') || lowerSymptoms.includes('tingling')) {
                insights.push(
                    'Reported numbness/tingling may indicate peripheral neuropathy, a common diabetes complication. Recommend ordering a nerve conduction study and assessing vitamin B12 levels to rule out other causes.'
                );
                testSuggestions.push('Nerve Conduction Study');
                medicationSuggestions.push({
                    name: 'Lisinopril',
                    dosage: '10mg once daily',
                    reason: 'To manage blood pressure and protect against diabetic nephropathy, which may contribute to neuropathy.'
                });
            }
        }

        setTestSuggestions([...new Set(testSuggestions)]);
        setMedicationSuggestions([...new Set(medicationSuggestions)]);
        setNextStepsSuggestions([...new Set(nextStepsSuggestions)]);
        console.log('Test suggestions:', testSuggestions);
        console.log('Medication suggestions:', medicationSuggestions);
        console.log('Next steps suggestions:', nextStepsSuggestions);

        try {
            const aiResponse = await HealthcareService.getSymptomAnalysis({ symptoms: symptomsText });
            console.log('AI response:', aiResponse);
            setAiSuggestions([...(aiResponse.suggestions || []), ...insights]);
        } catch (err) {
            console.error('AI analysis failed:', err);
            setAiSuggestions(insights.length > 0 ? insights : ['No specific AI insights available at this time.']);
        }
    };

    const startVoiceInput = (field) => {
        if (!('webkitSpeechRecognition' in window)) {
            alert('Speech recognition not supported in this browser.');
            return;
        }
        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.onstart = () => {
            if (field === 'symptoms') setIsListeningSymptoms(true);
            else setIsListeningComments(true);
        };
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (field === 'symptoms') setSymptoms(transcript);
            else setDoctorComments(transcript);
        };
        recognition.onend = () => {
            if (field === 'symptoms') setIsListeningSymptoms(false);
            else setIsListeningComments(false);
        };
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (field === 'symptoms') setIsListeningSymptoms(false);
            else setIsListeningComments(false);
        };
        recognition.start();
    };

    const addMedication = () => {
        if (!medication || !dosage) {
            alert('Please select a medication and enter a dosage.');
            return;
        }
        const suggestion = medicationSuggestions.find(s => s.name === medication);
        setMedicationsList((prev) => [...prev, { medication, dosage, reason: suggestion?.reason || 'Not specified', id: Date.now() }]);
        setMedication('');
        setDosage('');
    };

    const removeMedication = (id) => {
        setMedicationsList((prev) => prev.filter((med) => med.id !== id));
    };

    const addTest = () => {
        if (!test) {
            alert('Please select a test.');
            return;
        }
        setTestsList((prev) => [...prev, { test, id: Date.now(), result: 'pending', results_text: '', ai_insight: '' }]);
        setTest('');
    };

    const removeTest = (id) => {
        setTestsList((prev) => prev.filter((t) => t.id !== id));
    };

    const addQaPair = () => {
        if (currentQuestion && currentAnswer) {
            setQaList([...qaList, { question: currentQuestion, answer: currentAnswer }]);
            setCurrentQuestion(''); // Clear the current question after adding
            setCurrentAnswer('');
        }
    };

    const toggleQa = (index) => {
        setExpandedQa(expandedQa === index ? null : index);
    };

    const generateClinicalSummary = () => {
        const currentDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        const escapeHTML = (str) => {
            let p = document.createElement("p");
            p.appendChild(document.createTextNode(str));
            return p.innerHTML;
        };

        // Summarize symptoms in a concise two-line format
        const summarizedSymptoms = symptoms.length > 100 ? `${symptoms.substring(0, 100)}...` : symptoms;

        const summary = `
            <div style="font-family: Arial, sans-serif; width: 100%; padding: 20px; background: #fff; color: #333; line-height: 1.5;">
                <div style="text-align: center; background: #0056b3; color: #fff; padding: 10px; border-radius: 5px;">
                    <h1 style="margin: 0; font-size: 24px;">Narayana Multispeciality Hospital</h1>
                    <p style="margin: 5px 0 0; font-size: 14px;">Clinical Summary Report</p>
                </div>

                <div style="margin-top: 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="font-size: 18px; margin: 0 0 10px; color: #0056b3;">Patient Information</h2>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Name:</strong> ${escapeHTML(patient?.name || 'Unknown')}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>ID:</strong> ${escapeHTML(appointment.patientId || 'N/A')}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Date:</strong> ${escapeHTML(appointment.date || currentDate)}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Physician:</strong> ${escapeHTML(doctorName)}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Department:</strong> ${escapeHTML(patient?.department || 'Unknown')}</p>
                </div>

                <div style="margin-top: 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="font-size: 18px; margin: 0 0 10px; color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 5px;">Subjective</h2>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Symptoms:</strong> ${escapeHTML(summarizedSymptoms || 'No symptoms reported.')}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Q&A:</strong></p>
                    <ul style="list-style-type: none; padding-left: 0; margin: 5px 0;">
                        ${qaList.length > 0 ? qaList.map(qa => `
                            <li style="margin: 10px 0;">
                                <strong style="color: #0056b3;">${escapeHTML(qa.question)}</strong><br>
                                <span>${escapeHTML(qa.answer)}</span>
                            </li>
                        `).join('') : '<li>No Q&A recorded</li>'}
                    </ul>
                </div>

                <div style="margin-top: 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="font-size: 18px; margin: 0 0 10px; color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 5px;">Objective</h2>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Weight:</strong> ${escapeHTML(patient?.weight || 'Unknown')} kg</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Range of Motion:</strong> ${escapeHTML(patient?.rangeOfMotion || 'Not assessed')}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>X-Ray Results:</strong> ${escapeHTML(patient?.xrayResults || 'No X-ray results')}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Tests:</strong> ${testsList.map(t => `${escapeHTML(t.test)} (${escapeHTML(t.result)}${t.ai_insight ? ' - AI: ' + escapeHTML(t.ai_insight) : ''})`).join(', ') || 'None'}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Custom Fields:</strong> ${departmentConfig.length > 0 ? departmentConfig.map(field => `${escapeHTML(field.name)}: ${escapeHTML(customFields[field.name] || 'Not provided')}`).join(', ') : 'None'}</p>
                </div>

                <div style="margin-top: 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="font-size: 18px; margin: 0 0 10px; color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 5px;">Assessment</h2>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Physician Notes:</strong> ${escapeHTML(doctorComments || 'No assessment provided.')}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>AI Suggestions:</strong> ${aiSuggestions.length > 0 ? aiSuggestions.map(escapeHTML).join(', ') : 'None'}</p>
                </div>

                <div style="margin-top: 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="font-size: 18px; margin: 0 0 10px; color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 5px;">Plan</h2>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Prescription:</strong> ${medicationsList.map(med => `${escapeHTML(med.medication)} (${escapeHTML(med.dosage)}) - Reason: ${escapeHTML(med.reason)}`).join(', ') || 'None'}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Tests Ordered:</strong> ${testsList.filter(t => t.result === 'pending').map(t => escapeHTML(t.test)).join(', ') || 'None'}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Summary Type:</strong> ${escapeHTML(summaryType)}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Follow-Up:</strong> ${summaryType === 'Follow-Up' ? 'Recommended' : 'As needed'}</p>
                    <p style="margin: 5px 0; font-size: 14px;"><strong>Prescribed Next Steps:</strong> ${nextStepsSuggestions.length > 0 ? nextStepsSuggestions.map(escapeHTML).join(', ') : 'None'}</p>
                </div>

                ${treatmentHistory.length > 0 ? `
                <div style="margin-top: 20px; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="font-size: 18px; margin: 0 0 10px; color: #0056b3; border-bottom: 2px solid #0056b3; padding-bottom: 5px;">Treatment History</h2>
                    <ul style="list-style-type: disc; padding-left: 20px; margin: 5px 0;">
                        ${treatmentHistory.map(h => `<li style="font-size: 14px; margin: 5px 0;">${escapeHTML(h.date)}: ${escapeHTML(h.diagnosis)}</li>`).join('')}
                    </ul>
                </div>` : ''}

                <div style="margin-top: 20px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #ddd; padding-top: 10px;">
                    <p>Generated on: ${escapeHTML(currentDate)}</p>
                    <p>Narayana Multispeciality Hospital | 1-800-765-7678 | 1500 San Pablo Street</p>
                </div>
            </div>
        `;
        setClinicalSummary(summary);
        setIsSummaryOpen(true);
    };

    const exportSummaryToPDF = () => {
        const element = document.getElementById('summaryTemplate');
        if (!element) {
            console.error('Summary template element not found');
            return;
        }

        const clone = element.cloneNode(true);
        clone.style.position = 'absolute';
        clone.style.left = '0';
        clone.style.top = '0';
        clone.style.display = 'block';
        document.body.appendChild(clone);

        const opt = {
            margin: [0.5, 0.5, 0.5, 0.5],
            filename: `clinical_summary_${appointment.patientId || 'unknown'}_${Date.now()}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                logging: true,
                windowWidth: 794,
                windowHeight: 1123
            },
            jsPDF: {
                unit: 'in',
                format: 'letter',
                orientation: 'portrait'
            }
        };

        requestAnimationFrame(() => {
            setTimeout(() => {
                html2pdf()
                    .set(opt)
                    .from(clone)
                    .save()
                    .then(() => {
                        document.body.removeChild(clone);
                    })
                    .catch((err) => {
                        console.error('PDF generation failed:', err);
                        document.body.removeChild(clone);
                    });
            }, 1000);
        });
    };

    const handleCustomFieldChange = (name, value) => {
        setCustomFields({ ...customFields, [name]: value });
    };

    const handleSaveConsultation = async () => {
        const consultationData = {
            consultationId,
            patientId: appointment.patientId,
            patientName: patient?.name,
            issue: appointment.issue,
            date: appointment.date || '2025-03-25',
            time: appointment.time,
            department: patient?.department,
            symptoms,
            doctorComments,
            prescription: medicationsList,
            tests: testsList,
            summaryType,
            clinicalSummary,
            status: testsList.some((t) => t.result === 'pending') ? 'pending' : 'completed',
            doctorName,
            weight: patient?.weight || '',
            rangeOfMotion: patient?.rangeOfMotion || '',
            xrayResults: patient?.xrayResults || '',
            customFields,
            qaList
        };

        try {
            if (consultationId) {
                await HealthcareService.updateConsultation(consultationId, consultationData);
            } else {
                await HealthcareService.saveConsultation(consultationData);
            }
            alert('Consultation saved successfully!');
            navigate('/healthcare/clinical-summary');
        } catch (err) {
            setError(err.message || 'Failed to save consultation.');
            console.error(err);
        }
    };

    const handleEndConsultation = async () => {
        const consultationData = {
            consultationId,
            patientId: appointment.patientId,
            patientName: patient?.name,
            issue: appointment.issue,
            date: appointment.date || '2025-03-25',
            time: appointment.time,
            department: patient?.department,
            symptoms,
            doctorComments,
            prescription: medicationsList,
            tests: testsList,
            summaryType,
            clinicalSummary,
            status: 'completed',
            doctorName,
            weight: patient?.weight || '',
            rangeOfMotion: patient?.rangeOfMotion || '',
            xrayResults: patient?.xrayResults || '',
            customFields,
            qaList
        };

        try {
            await HealthcareService.updateConsultation(consultationId, consultationData);
            alert('Consultation ended successfully!');
            navigate('/healthcare/clinical-summary');
        } catch (err) {
            setError(err.message || 'Failed to end consultation.');
            console.error(err);
        }
    };

    const exportTestResultToPDF = (test) => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 10;
        let y = margin;

        doc.setFillColor(0, 86, 179);
        doc.rect(0, 0, pageWidth, 30, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.text('Narayana Multispeciality Hospital', margin, y + 10);
        doc.setFontSize(12);
        doc.text(`${test.test} Report`, pageWidth - margin - 40, y + 10);
        y += 30;

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(12);
        doc.text('Patient Details', margin, y + 10);
        doc.setDrawColor(0, 86, 179);
        doc.setLineWidth(0.5);
        doc.line(margin, y + 12, pageWidth - margin, y + 12);
        y += 20;

        doc.setFontSize(10);
        doc.text(`Name: ${patient?.name || 'Unknown'}`, margin, y);
        doc.text(`ID: ${patient?.id || appointment.patientId}`, margin + 60, y);
        doc.text(`Age: ${patient?.age || 'Unknown'}`, margin + 100, y);
        doc.text(`Gender: ${patient?.gender || 'Unknown'}`, margin + 140, y);
        y += 10;
        doc.text(`Date: ${appointment.date || '2025-03-26'}`, margin, y);
        doc.text(`Doctor: ${doctorName}`, margin + 60, y);
        y += 20;

        doc.setFontSize(12);
        doc.text('Test Results', margin, y);
        doc.line(margin, y + 2, pageWidth - margin, y + 2);
        y += 10;

        doc.setFontSize(10);
        doc.text(`Test: ${test.test}`, margin, y);
        y += 10;
        doc.text(`Result: ${test.result || 'Pending'}`, margin, y);
        y += 10;
        doc.text('Details:', margin, y);
        y += 5;
        const resultLines = doc.splitTextToSize(test.results_text || 'No results provided', pageWidth - 2 * margin);
        doc.text(resultLines, margin, y);
        y += resultLines.length * 5 + 5;
        if (test.ai_insight) {
            doc.text(`AI Insight: ${test.ai_insight}`, margin, y);
            y += 10;
        }

        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleDateString('en-US')}`, margin, doc.internal.pageSize.getHeight() - 20);
        doc.text('Narayana Multispeciality Hospital | 1-800-765-7678 | 1500 San Pablo Street', margin, doc.internal.pageSize.getHeight() - 10);

        doc.save(`${test.test}_report_${appointment.patientId || 'unknown'}.pdf`);
    };

    if (loading) return <div className={`${styles.healthcareSection} ${styles.loadingState}`}>Loading patient details...</div>;
    if (error) return <div className={`${styles.healthcareSection} ${styles.errorState}`}>Error: {error}</div>;
    if (!patient) return <div className={`${styles.healthcareSection} ${styles.errorState}`}>Patient not found.</div>;

    return (
        <div className={styles.clinicalSummaryWrapper}>
            <Sidebar />
            <div className={styles.clinicalSummaryContent}>
                <div className={styles.healthcareSection}>
                    <h2 className={styles.sectionTitle}>Patient Consultation {consultationId ? '(Resumed)' : ''}</h2>
                    <div className={styles.consultationContainer}>
                        <div className={styles.patientDetails}>
                            <h3 className={styles.subTitle}>Patient Information</h3>
                            <div className={styles.detailGrid}>
                                <label className={styles.detailLabel}>
                                    <span>Department</span>
                                    <input type="text" value={patient.department} disabled className={styles.inputField} />
                                </label>
                                <label className={styles.detailLabel}>
                                    <span>Name</span>
                                    <input type="text" value={patient.name} disabled className={styles.inputField} />
                                </label>
                                <label className={styles.detailLabel}>
                                    <span>Age</span>
                                    <input type="number" value={patient.age} disabled className={styles.inputField} />
                                </label>
                                <label className={styles.detailLabel}>
                                    <span>Gender</span>
                                    <input type="text" value={patient.gender} disabled className={styles.inputField} />
                                </label>
                                <label className={styles.detailLabel}>
                                    <span>Weight (kg)</span>
                                    <input
                                        type="number"
                                        value={patient.weight}
                                        onChange={(e) => setPatient({ ...patient, weight: e.target.value })}
                                        className={styles.inputField}
                                    />
                                </label>
                                <label className={styles.detailLabel}>
                                    <span>Range of Motion</span>
                                    <input
                                        type="text"
                                        value={patient.rangeOfMotion}
                                        onChange={(e) => setPatient({ ...patient, rangeOfMotion: e.target.value })}
                                        className={styles.inputField}
                                    />
                                </label>
                                <label className={styles.detailLabel}>
                                    <span>X-Ray Results</span>
                                    <input
                                        type="text"
                                        value={patient.xrayResults}
                                        onChange={(e) => setPatient({ ...patient, xrayResults: e.target.value })}
                                        className={styles.inputField}
                                    />
                                </label>
                                {departmentConfig.map((field) => (
                                    <label key={field.name} className={styles.detailLabel}>
                                        <span>{field.name}</span>
                                        {field.type === 'text' && (
                                            <input
                                                type="text"
                                                value={customFields[field.name] || ''}
                                                onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                                                className={styles.inputField}
                                            />
                                        )}
                                        {field.type === 'number' && (
                                            <input
                                                type="number"
                                                value={customFields[field.name] || ''}
                                                onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                                                className={styles.inputField}
                                            />
                                        )}
                                    </label>
                                ))}
                                <label className={styles.detailLabel}>
                                    <span>Doctor</span>
                                    <input type="text" value={doctorName} disabled className={styles.inputField} />
                                </label>
                            </div>

                            <div className={styles.qaSection}>
                                <h3 className={styles.subTitle}>Patient Q&A</h3>
                                {!isQaEnabled ? (
                                    <button onClick={() => setIsQaEnabled(true)} className={styles.generateQaBtn}>
                                        Generate Q&A
                                    </button>
                                ) : (
                                    <>
                                        <div className={styles.qaSuggestions}>
                                            <h4 className={styles.suggestionTitle}>Suggested Questions:</h4>
                                            <div className={styles.suggestionList}>
                                                {suggestedQuestions.map((question, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => setCurrentQuestion(question)}
                                                        className={`${styles.suggestionBtn} ${
                                                            currentQuestion === question ? styles.suggestionBtnActive : ''
                                                        }`}
                                                    >
                                                        {question}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {qaList.length > 0 && (
                                            <div className={styles.qaAccordion}>
                                                {qaList.map((qa, index) => (
                                                    <div key={index} className={styles.qaItem}>
                                                        <button className={styles.qaHeader} onClick={() => toggleQa(index)}>
                                                            <span>{qa.question}</span>
                                                            <span className={styles.qaToggle}>
                                                                {expandedQa === index ? '−' : '+'}
                                                            </span>
                                                        </button>
                                                        {expandedQa === index && (
                                                            <div className={styles.qaContent}>
                                                                <p>{qa.answer}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {currentQuestion && (
                                            <div className={styles.qaInputWrapper}>
                                                <label className={styles.detailLabel}>
                                                    <span>{currentQuestion}</span>
                                                    <textarea
                                                        value={currentAnswer}
                                                        onChange={(e) => setCurrentAnswer(e.target.value)}
                                                        placeholder="Enter patient’s answer..."
                                                        className={styles.enhancedTextarea}
                                                    />
                                                </label>
                                                <button onClick={addQaPair} className={styles.addAnswerBtn}>Add</button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>

                            <label className={styles.detailLabel}>
                                <span>Symptoms</span>
                                <div className={styles.inputWithVoice}>
                                    <textarea
                                        value={symptoms}
                                        onChange={(e) => setSymptoms(e.target.value)}
                                        placeholder="Enter symptoms here..."
                                        className={styles.enhancedTextarea}
                                    />
                                    <button
                                        onClick={() => startVoiceInput('symptoms')}
                                        className={`${styles.voiceBtn} ${isListeningSymptoms ? styles.listening : ''}`}
                                    >
                                        <span className="material-icons">mic</span>
                                    </button>
                                </div>
                            </label>
                            <label className={styles.detailLabel}>
                                <span>Doctor Comments</span>
                                <div className={styles.inputWithVoice}>
                                    <textarea
                                        value={doctorComments}
                                        onChange={(e) => setDoctorComments(e.target.value)}
                                        placeholder="Enter comments here..."
                                        className={styles.enhancedTextarea}
                                    />
                                    <button
                                        onClick={() => startVoiceInput('comments')}
                                        className={`${styles.voiceBtn} ${isListeningComments ? styles.listening : ''}`}
                                    >
                                        <span className="material-icons">mic</span>
                                    </button>
                                </div>
                            </label>
                        </div>
                        <div className={styles.consultationDetails}>
                            <div className={styles.aiInsightsCard}>
                                <h3 className={styles.subTitle}>AI Insights</h3>
                                {aiSuggestions.length > 0 ? (
                                    <ul className={styles.aiList}>
                                        {aiSuggestions.map((insight, index) => (
                                            <li key={index} className={styles.aiItem}>{insight}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className={styles.noInsights}>No specific AI insights available at this time.</p>
                                )}
                            </div>

                            <div className={styles.prescriptionSection}>
                                <h3 className={styles.subTitle}>Prescription</h3>
                                <div className={styles.prescriptionForm}>
                                    <label className={styles.detailLabel}>
                                        <span>Medication</span>
                                        <select
                                            value={medication}
                                            onChange={(e) => {
                                                setMedication(e.target.value);
                                                const suggestion = medicationSuggestions.find(s => s.name === e.target.value);
                                                setDosage(suggestion?.dosage || '');
                                            }}
                                            className={styles.inputField}
                                        >
                                            <option value="">Select medication</option>
                                            {availableMedications.map((m) => (
                                                <option key={m} value={m}>{m}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label className={styles.detailLabel}>
                                        <span>Dosage</span>
                                        <input
                                            type="text"
                                            value={dosage}
                                            onChange={(e) => setDosage(e.target.value)}
                                            placeholder="e.g., 500mg twice daily"
                                            className={styles.inputField}
                                        />
                                    </label>
                                    <button onClick={addMedication} className={styles.addMedicationBtn}>Add Medication</button>
                                </div>
                                {medicationSuggestions.length > 0 && (
                                    <div className={styles.testSuggestions}>
                                        <span>Suggested Medications: </span>
                                        {medicationSuggestions.map((suggestion) => (
                                            <button
                                                key={suggestion.name}
                                                onClick={() => {
                                                    setMedication(suggestion.name);
                                                    setDosage(suggestion.dosage);
                                                }}
                                                className={styles.suggestionBtn}
                                            >
                                                {suggestion.name} ({suggestion.dosage})
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {medicationsList.length > 0 && (
                                    <div className={styles.medicationList}>
                                        {medicationsList.map((med) => (
                                            <div key={med.id} className={styles.medicationItem}>
                                                <span>{med.medication} ({med.dosage}) - Reason: {med.reason}</span>
                                                <button
                                                    onClick={() => removeMedication(med.id)}
                                                    className={styles.removeMedicationBtn}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className={styles.testsSection}>
                                <h3 className={styles.subTitle}>Diagnostic Tests</h3>
                                <div className={styles.testsForm}>
                                    <label className={styles.detailLabel}>
                                        <span>Test</span>
                                        <select
                                            value={test}
                                            onChange={(e) => setTest(e.target.value)}
                                            className={styles.inputField}
                                        >
                                            <option value="">Select test</option>
                                            {availableTests.map((t) => (
                                                <option key={t} value={t}>{t}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <button onClick={addTest} className={styles.addTestBtn}>Add Test</button>
                                </div>
                                {testSuggestions.length > 0 && (
                                    <div className={styles.testSuggestions}>
                                        <span>Suggested Tests: </span>
                                        {testSuggestions.map((suggestion) => (
                                            <button
                                                key={suggestion}
                                                onClick={() => setTest(suggestion)}
                                                className={styles.suggestionBtn}
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {testsList.length > 0 && (
                                    <div className={styles.testsList}>
                                        {testsList.map((t) => (
                                            <div key={t.id} className={styles.testItem}>
                                                <div>
                                                    <span>{t.test}</span>
                                                    <span className={styles.testResult}>Result: {t.result || 'pending'}</span>
                                                    {t.results_text && <span className={styles.testDetails}>Details: {t.results_text}</span>}
                                                    {t.ai_insight && <span className={styles.aiInsight}>AI Insight: {t.ai_insight}</span>}
                                                    <button
                                                        onClick={() => exportTestResultToPDF(t)}
                                                        className={styles.fileLink}
                                                    >
                                                        Export Report as PDF
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => removeTest(t.id)}
                                                    className={styles.removeTestBtn}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className={styles.nextStepsSection}>
                                <h3 className={styles.subTitle}>Prescribed Next Steps</h3>
                                {nextStepsSuggestions.length > 0 && (
                                    <div className={styles.testSuggestions}>
                                        <span>Suggested Next Steps: </span>
                                        {nextStepsSuggestions.map((suggestion) => (
                                            <span key={suggestion} className={styles.suggestionText}>{suggestion}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className={styles.summarySection}>
                                <h3 className={styles.subTitle}>Clinical Summary</h3>
                                <label className={styles.detailLabel}>
                                    <span>Summary Type</span>
                                    <select
                                        value={summaryType}
                                        onChange={(e) => setSummaryType(e.target.value)}
                                        className={styles.inputField}
                                    >
                                        <option value="Discharge">Discharge</option>
                                        <option value="Follow-Up">Follow-Up</option>
                                        <option value="Referral">Referral</option>
                                    </select>
                                </label>
                                <button onClick={generateClinicalSummary} className={styles.generateSummaryBtn}>Generate Summary</button>
                            </div>
                            {treatmentHistory.length > 0 && (
                                <div className={styles.treatmentHistorySection}>
                                    <h3 className={styles.subTitle}>Treatment History</h3>
                                    <ul>
                                        {treatmentHistory.map((h, i) => (
                                            <li key={i}>{h.date}: {h.diagnosis} - {h.treatment}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <div className={styles.buttonGroup}>
                                <button onClick={handleSaveConsultation} className={styles.saveConsultationBtn}>Save Consultation</button>
                                <button onClick={handleEndConsultation} className={styles.endConsultationBtn}>End Consultation</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {isSummaryOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modalContent}>
                        <h2>Clinical Summary</h2>
                        <div dangerouslySetInnerHTML={{ __html: clinicalSummary }} />
                        <div className={styles.modalButtons}>
                            <button onClick={exportSummaryToPDF} className={styles.generateSummaryBtn}>Download as PDF</button>
                            <button onClick={() => setIsSummaryOpen(false)} className={styles.closeModalBtn}>Close</button>
                        </div>
                        <div id="summaryTemplate" className={styles.offScreenTemplate} dangerouslySetInnerHTML={{ __html: clinicalSummary }} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ConsultationPage;