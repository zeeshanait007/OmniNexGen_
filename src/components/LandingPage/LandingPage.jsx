// components/LandingPage/LandingPage.jsx
import React from 'react';
import IndustryCarousel from './IndustryCarousel';
import styles from './LandingPage.module.css';
import { useNavigate } from 'react-router-dom';

const LandingPage = ({ user }) => {
    const navigate = useNavigate();

    const handleSectorClick = (sector) => {
        if (sector === "healthcare") {
            navigate('/healthcare');
        } else {
            console.log(`${sector} - Coming Soon!`);
        }
    };

    return (
        <div className={styles.landingPage}>
            <header className={styles.header}>
                <h1>Welcome to OmniNexGen</h1>
                <p>Where Gen AI Redefines Possibility and Evokes Curiosity!</p>
            </header>

            <section className={styles.aboutSection}>
                <h2>About OmniNexGen</h2>
                <p>
                    Welcome to OmniNexGen, a cutting-edge platform revolutionizing industries with custom AI agents.
                    Tailored solutions empower businesses across Healthcare, Finance, Manufacturing, Retail, and Real Estate,
                    adapting to needs like clinical summaries, portfolio optimization, production efficiency, customer experiences,
                    and real estate descriptions. Innovation meets efficiency with scalable, industry-specific AI transformations.
                </p>
            </section>

            <section className={styles.industrySectors}>
                <h2>Explore Our Agentic Solutions</h2>
                <IndustryCarousel onSectorClick={handleSectorClick} />
            </section>
        </div>
    );
};

export default LandingPage;