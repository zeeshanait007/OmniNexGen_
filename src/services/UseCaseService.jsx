// src/services/UseCaseService.jsx
const initialUseCases = {
    healthcare: [
        { name: 'Clinical Summary', enabled: true },
        { name: 'Patient Monitoring', enabled: false },
    ],
    finance: [
        { name: 'Fraud Detection', enabled: false },
        { name: 'Portfolio Optimization', enabled: false },
    ],
};

const UseCaseService = {
    async getUseCases() {
        return new Promise((resolve) => {
            const storedUseCases = localStorage.getItem('useCases');
            const parsedUseCases = storedUseCases ? JSON.parse(storedUseCases) : initialUseCases;
            setTimeout(() => resolve(parsedUseCases), 500); // Simulate API delay
        });
    },

    async toggleUseCase(sector, useCaseName) {
        return new Promise((resolve, reject) => {
            const storedUseCases = localStorage.getItem('useCases');
            const parsedUseCases = storedUseCases ? JSON.parse(storedUseCases) : initialUseCases;

            const sectorUseCases = parsedUseCases[sector];
            if (!sectorUseCases) {
                reject(new Error(`Sector "${sector}" not found.`));
                return;
            }

            const useCase = sectorUseCases.find(uc => uc.name === useCaseName);
            if (!useCase) {
                reject(new Error(`Use case "${useCaseName}" in sector "${sector}" not found.`));
                return;
            }

            useCase.enabled = !useCase.enabled;
            localStorage.setItem('useCases', JSON.stringify(parsedUseCases));

            setTimeout(() => resolve(), 500); // Simulate API delay
        });
    },
};

export default UseCaseService;