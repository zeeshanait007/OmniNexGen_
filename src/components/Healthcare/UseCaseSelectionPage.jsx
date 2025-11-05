// src/components/Healthcare/UseCaseSelectionPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './Healthcare.module.css';
import UseCaseService from '../../services/UseCaseService';

const UseCaseSelectionPage = () => {
    const [useCases, setUseCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUseCases = async () => {
            setLoading(true);
            try {
                const data = await UseCaseService.getUseCases();
                const healthcareUseCases = data.healthcare || [];
                // Filter only enabled use cases
                const enabledUseCases = healthcareUseCases.filter((uc) => uc.enabled);
                setUseCases(enabledUseCases);
            } catch (err) {
                setError(err.message || 'Failed to load use cases.');
            } finally {
                setLoading(false);
            }
        };

        fetchUseCases();
    }, []);

    if (loading) {
        return <div className={styles.healthcareSection}>Loading use cases...</div>;
    }

    if (error) {
        return <div className={styles.healthcareSection}>Error: {error}</div>;
    }

    return (
        <div className={styles.healthcareSection}>
            <h2>Healthcare Use Cases</h2>
            <p>Select a use case to proceed.</p>
            <div className={styles.useCaseTiles}>
                {useCases.length === 0 ? (
                    <p>No enabled use cases available.</p>
                ) : (
                    useCases.map((useCase) => (
                        <Link
                            key={useCase.name}
                            to={`/healthcare/${useCase.name.toLowerCase().replace(/\s+/g, '-')}`}
                            className={styles.useCaseTile}
                        >
                            <h4>{useCase.name}</h4>
                            <p>{useCase.enabled ? 'Enabled' : 'Disabled'}</p>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
};

export default UseCaseSelectionPage;