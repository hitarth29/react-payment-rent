import axios from 'axios';

// Assuming your base API URL
const API_URL = 'http://localhost:5000/api/v1/'; 


// --- AXIOS CLIENT SETUP (SHOULD BE IN A SHARED FILE IN PRODUCTION) ---

// 1. Create a base Axios instance
const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * 2. Axios Interceptor: Automatically add JWT token to every request.
 */
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token'); 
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
        return response;
    },
    (error) => {
        const { status } = error.response || {};

        if (status === 401) {
            console.warn('Authentication failed (401). Forcing user logout...');
            localStorage.removeItem('token');
            // window.location.href = '/login'; 
            window.location.reload();
            
            return new Promise(() => {}); 
        }

        return Promise.reject(error);
    }
);

// ----------------------------------------------------------------------
// --- PLACE API CALLS (CRUD) ---
// ----------------------------------------------------------------------

/**
 * FETCH PLACES (Read All)
 * @param {string} search - Search query for name/address.
 * @param {string} sortColumn - Column to sort by.
 * @param {string} sortOrder - Sort direction ('asc' or 'desc').
 * @param {number} page - Current page number.
 * @param {number} pageSize - Number of items per page.
 */
export const fetchPlaces = async (search, sortColumn, sortOrder, page, pageSize) => {
    try {
        const response = await apiClient.get(`places`, {
            params: {
                search,
                sortColumn,
                sortOrder,
                page,
                pageSize,
            },
        });
        // The backend should return { count, places: [] }
        return response.data; 

    } catch (error) {
        console.error('Error fetching places:', error);
        // Use the backend's error message if available
        throw new Error(error.response?.data?.error || 'Could not retrieve place list.'); 
    }
};

/**
 * ADD NEW PLACE (Create)
 * @param {object} newPlacePayload - Place data (name, address, latitude, longitude).
 */
export const addPlace = async (newPlacePayload) => {
    try {
        const response = await apiClient.post(`places`, newPlacePayload);
        return response.data;

    } catch (error) {
        console.error('Error adding new place:', error.response?.data || error.message);
        throw new Error(`Failed to add place: ${error.response?.data?.error || 'Unknown error'}`);
    }
};

/**
 * UPDATE PLACE (Update)
 * @param {object} placePayload - Place data including the 'id'.
 */
export const updatePlace = async (placePayload) => {
    const placeId = placePayload.id;
    if (!placeId) {
        throw new Error("Place ID is required for update.");
    }
    
    try {
        // Use PUT or PATCH based on your backend implementation (PATCH is common for partial updates)
        const response = await apiClient.put(`places/${placeId}`, placePayload);
        return response.data;

    } catch (error) {
        console.error(`Error updating place ${placeId}:`, error.response?.data || error.message);
        throw new Error(`Failed to update place: ${error.response?.data?.error || 'Unknown error'}`);
    }
};

/**
 * DELETE PLACE (Delete)
 * @param {number} placeId - The ID of the place to delete.
 */
export const deletePlace = async (placeId) => {
    if (!placeId) {
        throw new Error("Place ID is required for deletion.");
    }
    try {
        const response = await apiClient.delete(`places/${placeId}`);
        return response.data; 
    } catch (error) {
        console.error(`Error deleting place ${placeId}:`, error.response?.data || error.message);
        throw new Error(`Failed to delete place: ${error.response?.data?.error || 'Unknown error'}`);
    }
};