// src/services/userService.js

import axios from 'axios';

// Assuming your base API URL
const API_URL = 'http://localhost:5000/api/v1/'; 


// 1. Create a base Axios instance
const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * 2. Axios Interceptor: Automatically add JWT token to every request.
 * We assume the JWT is stored under the key 'token' in localStorage 
 * after a successful login.
 */
apiClient.interceptors.request.use(
    (config) => {
        // Retrieve the token from storage (replace with your actual storage method)
        const token = localStorage.getItem('token'); 
       
        // If a token exists, attach it to the Authorization header
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// --- Response Interceptor (Handles 401 Unauthorized Errors) ---
apiClient.interceptors.response.use(
    (response) => {
        // Return successful responses directly
        return response;
    },
    (error) => {
        // Check if the error is a 401 Unauthorized response
        const { status } = error.response || {};

        if (status === 401) {
            console.warn('Authentication failed (401). Forcing user logout...');
            
            // 1. Clear the stored token
            localStorage.removeItem('token');
            
            // 2. Clear Redux state (if applicable and you can access the store/dispatch)
            // Example if you have access to the store: store.dispatch(logout()); 

            // 3. Optional: Redirect or reload the page to apply the logout state
            // window.location.href = '/login'; // Redirect to a login page
            window.location.reload(); // Hard reload is usually effective for immediate logout
            
            // Prevent further execution of the original API call's promise chain
            return new Promise(() => {}); 
        }

        // For all other errors (400, 500, etc.), reject the promise as normal
        return Promise.reject(error);
    }
);


// ----------------------------------------------------------------------
// --- UPDATED API CALLS to use apiClient ---
// ----------------------------------------------------------------------

// --- FETCH USERS ---
export const fetchUsers = async (search, sortColumn, sortOrder, page, pageSize, role) => {
    try {
        // Use apiClient instead of raw axios
        const response = await apiClient.get(`users`, {
            params: {
                search,
                sortColumn,
                sortOrder,
                page,
                pageSize,
                role,
            },
        });
        return response.data; 

    } catch (error) {
        console.error('Error fetching users:', error);
        throw new Error('Could not retrieve user list.'); 
    }
};

// --- UPDATE USER ---
export const updateUser = async (userPayload) => {
    const userId = userPayload.id;
    if (!userId) {
        throw new Error("User ID is required for update.");
    }
    
    try {
        // Use apiClient instead of raw axios
        const response = await apiClient.patch(`users/${userId}`, userPayload);
        return response.data;

    } catch (error) {
        console.error(`Error updating user ${userId}:`, error.response?.data || error.message);
        throw new Error(`Failed to update user: ${error.response?.data?.message || 'Unknown error'}`);
    }
};

// --- ADD NEW USER ---
// NOTE: If user creation is only for non-logged-in users (e.g., public registration), 
// this function should NOT use the interceptor/token, or you need to bypass it.
// Assuming this is an admin-level feature, we'll keep the token logic.
export const addUser = async (newUserPayload) => {
    const { id, ...payloadWithoutId } = newUserPayload; 

    try {
        // Use apiClient instead of raw axios
        const response = await apiClient.post(`users`, payloadWithoutId);
        return response.data;

    } catch (error) {
        console.error('Error adding new user:', error.response?.data || error.message);
        throw new Error(`Failed to add user: ${error.response?.data?.message || 'Unknown error'}`);
    }
};

// --- DELETE USER ---
export const deleteUser = async (userId) => {
    if (!userId) {
        throw new Error("User ID is required for deletion.");
    }
    try {
        // Use apiClient instead of raw axios
        const response = await apiClient.delete(`users/${userId}`);
        return response.data; 
    } catch (error) {
        console.error(`Error deleting user ${userId}:`, error.response?.data || error.message);
        throw new Error(`Failed to delete user: ${error.response?.data?.message || 'Unknown error'}`);
    }
};

// --- FETCH DASHBOARD METRICS ---
export const fetchDashboardMetrics = async () => {
    try {
        // Use apiClient instead of raw axios
        const response = await apiClient.get(`users/dashboard`);
        return response.data; 
    } catch (error) {
        console.error('Error fetching dashboard metrics:', error);
        throw new Error('Could not retrieve dashboard metrics.'); 
    }
};