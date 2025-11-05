import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './AdminPortal.module.css';
import UseCaseService from '../../services/UseCaseService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHeartbeat, faDollarSign, faShoppingCart, faIndustry, faHome,
    faGraduationCap, faTruck, faFilm, faUsers, faSpinner, faCogs
} from '@fortawesome/free-solid-svg-icons';

const ManageUseCases = () => {
    const [useCases, setUseCases] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUseCases = async () => {
            setLoading(true);
            try {
                const data = await UseCaseService.getUseCases();
                setUseCases(data);
            } catch (err) {
                setError(err.message || 'Failed to load use cases.');
            } finally {
                setLoading(false);
            }
        };

        fetchUseCases();
    }, []);

    if (loading) {
        return (
            <div className={styles.adminSection}>
                <div className={styles.loadingSpinner}>
                    <FontAwesomeIcon icon={faSpinner} spin size="2x" />
                    <p>Loading use cases...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return <p className={styles.adminSection}>Error: {error}</p>;
    }

    // Map sectors to icons
    const sectorIcons = {
        healthcare: faHeartbeat,
        finance: faDollarSign,
        retail: faShoppingCart,
        manufacturing: faIndustry,
        realestate: faHome,
        education: faGraduationCap,
        supplychain: faTruck,
        entertainment: faFilm,
        hr: faUsers
    };

    return (
        <div className={styles.adminSection}>
            <div className={styles.sectionHeader}>
                <h2>Manage Use Cases</h2>
                <p>Configure data sources for each use case.</p>
            </div>
            <div className={styles.useCaseGroups}>
                {Object.entries(useCases).map(([sector, cases]) => (
                    <div key={sector} className={styles.useCaseGroup}>
                        <div className={styles.groupHeader}>
                            <FontAwesomeIcon
                                icon={sectorIcons[sector.toLowerCase()] || faHeartbeat}
                                className={styles.groupIcon}
                            />
                            <h4>{sector.charAt(0).toUpperCase() + sector.slice(1)}</h4>
                        </div>
                        <div className={styles.useCaseTiles}>
                            {cases.map((useCase) => (
                                <div
                                    key={useCase.name}
                                    className={`${styles.useCaseTile} ${useCase.enabled ? styles.useCaseActive : styles.useCaseInactive}`}
                                >
                                    <div className={styles.tileHeader}>
                                        <FontAwesomeIcon
                                            icon={sectorIcons[sector.toLowerCase()] || faHeartbeat}
                                            className={styles.tileIcon}
                                        />
                                        <h5>{useCase.name}</h5>
                                    </div>
                                    <p
                                        className={`${styles.tileStatus} ${
                                            useCase.enabled ? styles.tileStatusActive : styles.tileStatusInactive
                                        }`}
                                    >
                                        {useCase.enabled ? 'Active' : 'Inactive'}
                                    </p>
                                    <p className={styles.tilePrice}>Price: $50</p>
                                    <Link
                                        to={`/admin/setup-use-case/${sector}/${useCase.name}`}
                                        className={styles.configureBtn}
                                    >
                                        <FontAwesomeIcon icon={faCogs} className={styles.connectIcon} />
                                        Configure
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ManageUseCases;