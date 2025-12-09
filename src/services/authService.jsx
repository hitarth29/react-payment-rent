// src/services/authService.js
import axios from 'axios';

// IMPORTANT: Replace with your actual backend URL
const API_URL = 'http://localhost:5000/api/v1/'; 

// Function to get initial state from Local Storage (MOVED TO TOP)
const getInitialUser = () => {
    try {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
        console.error("Error parsing user from localStorage:", error);
        return null;
    }
};

// Function to handle login API call and Local Storage update
const login = async (userData) => {
    try {
        const response = await axios.post(API_URL + 'users/login', userData);
        
        // --- FIX STARTS HERE ---
        const userDataToStore = response.data.data; // Extract the object from the 'data' field
        
        if (userDataToStore && userDataToStore.token) {
            try {
                // Store ONLY the core user data object (which contains the token)
                localStorage.setItem('user', JSON.stringify(userDataToStore));
             
                localStorage.setItem('token', userDataToStore.token);
            } catch (storageError) {
                const message =
                        (storageError.response && storageError.response.data && storageError.response.data.message) ||
                        storageError.message ||
                        'Login failed due to an unknown network or server error.';
                    
                    throw new Error(message); 
            }
        }
        
        return userDataToStore; 
     
        
    } catch (error) {
        const message =
            (error.response && error.response.data && error.response.data.message) ||
            error.message ||
            'Login failed due to an unknown network or server error.';
        
        throw new Error(message); 
    }
};

// Function to handle logout (clear Local Storage)
const logout = () => {
    localStorage.removeItem('user');
};

const authService = {
    login,
    logout, 
    // Now user is initialized AFTER getInitialUser is defined
    user: getInitialUser(), 
};

export default authService;