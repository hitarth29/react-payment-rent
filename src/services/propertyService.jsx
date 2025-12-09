// src/services/propertyService.js

import axios from "axios";

console.log(process.env.REACT_APP_API_BASE_URL)
const API_URL =  process.env.REACT_APP_API_BASE_URL+"/api/v1/";

// ----------------------------------------------------------------------
// AXIOS INSTANCE (same as userService)
// ----------------------------------------------------------------------

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const { status } = error.response || {};

        if (status === 401) {
            console.warn("Authentication failed (401). Logging out...");

            localStorage.removeItem("token");
            window.location.reload();

            return new Promise(() => {});
        }
        return Promise.reject(error);
    }
);

// ----------------------------------------------------------------------
// PROPERTY SERVICE METHODS
// ----------------------------------------------------------------------

/**
 * GET ALL PROPERTIES (for landlord dashboard)
 */
export const fetchProperties = async (search, sortColumn, sortOrder, page, pageSize) => {
    try {
       
        const response = await apiClient.get("properties", {
            params: { search, sortColumn, sortOrder, page, pageSize }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching properties:", error);
        throw new Error("Could not retrieve property list.");
    }
};

/**
 * GET A SINGLE PROPERTY
 */
export const getPropertyById = async (propertyId) => {
    try {
        const response = await apiClient.get(`properties/${propertyId}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching property:", error);
        throw new Error("Could not fetch property details.");
    }
};

/**
 * ADD NEW PROPERTY (with optional images)
 */
export const addProperty = async (payload, images = []) => {
    try {
        // When images exist → send multipart/form-data
        if (images.length > 0) {
            const formData = new FormData();

            // Append property data
            Object.keys(payload).forEach((key) => {
                formData.append(key, payload[key]);
            });

            // Append image files
            images.forEach((file) => {
                formData.append("images", file);
            });

            const response = await apiClient.post("properties", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            return response.data;
        }

        // No images → normal JSON request
        const response = await apiClient.post("properties", payload);
        return response.data;
    } catch (error) {
        console.error("Error adding property:", error.response?.data || error.message);
        throw new Error(`Failed to add property: ${error.response?.data?.message || "Unknown error"}`);
    }
};

/**
 * UPDATE PROPERTY (with optional new images)
 */
export const updateProperty = async (propertyId, payload, images = []) => {
    try {
        // If images exist → use multipart/form-data
        if (images.length > 0) {
            const formData = new FormData();

            Object.keys(payload).forEach((key) => {
                formData.append(key, payload[key]);
            });

            images.forEach((file) => {
                formData.append("images", file);
            });

            const response = await apiClient.patch(`properties/${propertyId}`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            return response.data;
        }

        // Normal JSON update
        const response = await apiClient.patch(`properties/${propertyId}`, payload);
        return response.data;

    } catch (error) {
        console.error("Error updating property:", error.response?.data || error.message);
        throw new Error(`Failed to update property: ${error.response?.data?.message || "Unknown error"}`);
    }
};

/**
 * DELETE PROPERTY
 */
export const deleteProperty = async (propertyId) => {
    try {
        const response = await apiClient.delete(`properties/${propertyId}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting property:", error.response?.data || error.message);
        throw new Error(`Failed to delete property: ${error.response?.data?.message || "Unknown error"}`);
    }
};

/**
 * DELETE SPECIFIC IMAGE
 */
export const deletePropertyImage = async (imageId) => {
    try {
        const response = await apiClient.delete(`properties/images/${imageId}`);
        return response.data;
    } catch (error) {
        console.error("Error deleting image:", error.response?.data || error.message);
        throw new Error(`Failed to delete image: ${error.response?.data?.message || "Unknown error"}`);
    }
};
