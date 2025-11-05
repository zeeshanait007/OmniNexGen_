// components/Profile/Profile.jsx
import React, { useState } from 'react';
import styles from './Profile.module.css';
import AuthService from '../../services/AuthService';

const Profile = () => {
    const user = AuthService.getCurrentUser(); // Get current user

    // Local state for editing
    const [editableUser, setEditableUser] = useState({ ...user });

    const handleChange = (e) => {
        setEditableUser({
            ...editableUser,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Here you would call an API to update the user details
        console.log('Updating user with:', editableUser);
        AuthService.updateUser(editableUser);  // Save and Update Local Data

        alert('Profile updated!'); // Give user feedback
    };

    return (
        <div className={styles.profileContainer}>
            <h2>Profile</h2>
            {user ? (
                <form onSubmit={handleSubmit} className={styles.profileForm}>
                    <label>
                        Username:
                        <input
                            type="text"
                            name="username"
                            value={editableUser.username || ''}
                            onChange={handleChange}
                        />
                    </label>
                    <label>
                        Email:
                        <input
                            type="email"
                            name="email"
                            value={editableUser.email || ''}
                            onChange={handleChange}
                        />
                    </label>
                    <div>Role: {editableUser.role}</div>
                    <button type="submit">Update Profile</button>
                </form>
            ) : (
                <p>Please log in to view your profile.</p>
            )}
        </div>
    );
};

export default Profile;