import React, { useState, useRef } from 'react';
import styles from './IndustryCarousel.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faHeartbeat, faDollarSign, faShoppingCart, faIndustry, faHome,
    faGraduationCap, faTruck, faFilm, faUsers, faChevronLeft, faChevronRight
} from '@fortawesome/free-solid-svg-icons';

const IndustryCarousel = ({ onSectorClick }) => {
    const sectors = [
        { name: "Healthcare", icon: faHeartbeat, color: "#6a6ab0", available: true, desc: "AI-powered clinical summaries" },
        { name: "Finance", icon: faDollarSign, color: "#6a6ab0", available: false, desc: "Portfolio optimization tools" },
        { name: "Retail", icon: faShoppingCart, color: "#6a6ab0", available: false, desc: "Enhanced customer experiences" },
        { name: "Manufacturing", icon: faIndustry, color: "#6a6ab0", available: false, desc: "Production efficiency boosts" },
        { name: "Real Estate", icon: faHome, color: "#6a6ab0", available: false, desc: "Automated property descriptions" },
        { name: "Education", icon: faGraduationCap, color: "#6a6ab0", available: false, desc: "Personalized learning aids" },
        { name: "Supply Chain", icon: faTruck, color: "#6a6ab0", available: false, desc: "Logistics optimization" },
        { name: "Entertainment", icon: faFilm, color: "#6a6ab0", available: false, desc: "Content recommendation engines" },
        { name: "HR", icon: faUsers, color: "#6a6ab0", available: false, desc: "Talent management solutions" }
    ];

    const [currentIndex, setCurrentIndex] = useState(0);
    const carouselRef = useRef(null);
    const tilesPerView = 4; // Number of tiles visible at once (adjustable)

    const handlePrev = () => {
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => Math.min(prev + 1, sectors.length - tilesPerView));
    };

    const handleDotClick = (index) => {
        setCurrentIndex(index);
    };

    const handleKeyDown = (e) => {
        if (e.key === "ArrowLeft") handlePrev();
        if (e.key === "ArrowRight") handleNext();
    };

    return (
        <div className={styles.carouselContainer}>
            <div
                className={styles.carousel}
                role="region"
                aria-label="Industry sectors carousel"
                tabIndex={0}
                onKeyDown={handleKeyDown}
            >
                <button
                    className={`${styles.carouselArrow} ${styles.leftArrow}`}
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    aria-label="Previous sector"
                >
                    <FontAwesomeIcon icon={faChevronLeft} />
                </button>
                <div className={styles.carouselTrack} ref={carouselRef} style={{ transform: `translateX(-${currentIndex * (100 / tilesPerView)}%)` }}>
                    {sectors.map((sector, index) => (
                        <div
                            key={index}
                            className={`${styles.sectorTile} ${!sector.available ? styles.comingSoon : ''}`}
                            onClick={() => onSectorClick(sector.name.toLowerCase())}
                            role="button"
                            tabIndex={0}
                            aria-label={`Explore ${sector.name} - ${sector.available ? 'Available now' : 'Coming soon'}`}
                        >
                            <FontAwesomeIcon icon={sector.icon} size="2x" color={sector.color} />
                            <h3>{sector.name}</h3>
                            <p>{sector.desc}</p>
                            {!sector.available && <span className={styles.comingSoonBadge}>Coming Soon</span>}
                        </div>
                    ))}
                </div>
                <button
                    className={`${styles.carouselArrow} ${styles.rightArrow}`}
                    onClick={handleNext}
                    disabled={currentIndex >= sectors.length - tilesPerView}
                    aria-label="Next sector"
                >
                    <FontAwesomeIcon icon={faChevronRight} />
                </button>
            </div>
            <div className={styles.carouselDots}>
                {Array(Math.ceil(sectors.length - tilesPerView + 1))
                    .fill()
                    .map((_, idx) => (
                        <span
                            key={idx}
                            className={`${styles.dot} ${idx === currentIndex ? styles.active : ''}`}
                            onClick={() => handleDotClick(idx)}
                            role="button"
                            aria-label={`Go to slide ${idx + 1}`}
                            tabIndex={0}
                        />
                    ))}
            </div>
        </div>
    );
};

export default IndustryCarousel;