// src/services/HealthcareService.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const HealthcareService = {
    getAppointments: async (date) => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/appointments/${date}`);
        return response.data;
    },

    getAllAppointments: async () => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/all_appointments`);
        return response.data;
    },

    getPatientDetails: async (patientId) => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/patients/${patientId}`);
        return response.data;
    },

    saveConsultation: async (consultation) => {
        const response = await axios.post(`${API_BASE_URL}/healthcare/consultations`, consultation);
        return response.data;
    },

    updateConsultation: async (consultationId, consultation) => {
        const response = await axios.put(`${API_BASE_URL}/healthcare/consultations/${consultationId}`, consultation);
        return response.data;
    },

    getConsultation: async (consultationId) => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/consultations/${consultationId}`);
        return response.data;
    },

    getAllConsultations: async () => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/consultations`);
        return response.data;
    },

    getEHR: async (patientId) => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/ehr/${patientId}`);
        return response.data;
    },
    getDepartmentConfiguration: async (department) => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/department-config/${department}`);
        return response.data;
    },
    getSymptomAnalysis: async (symptoms) => {
        const response = await axios.post(`${API_BASE_URL}/healthcare/ai/symptom-analysis`, symptoms);
        return response.data;
    },

    getTreatmentHistory: async (patientId) => {
        const response = await axios.get(`${API_BASE_URL}/healthcare/patient/${patientId}/treatment-history`);
        return response.data;
    },
};

export default HealthcareService;