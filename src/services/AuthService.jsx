// services/AuthService.jsx
const AuthService = {
    login: (userData) => {
        localStorage.setItem('user', JSON.stringify(userData));
    },

    logout: () => {
        localStorage.removeItem('user');
    },

    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            return JSON.parse(userStr);
        } else {
            return null;
        }
    },
    updateUser: (updatedUser) => {
        localStorage.setItem('user', JSON.stringify(updatedUser));
    },
};

export default AuthService;