// src/pages/Places/Places.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import 'react-toastify/dist/ReactToastify.css';

// Import all place service functions
import { fetchPlaces, updatePlace, addPlace, deletePlace } from '../services/placeService'; 


// --- Map Configuration ---
const libraries = ['places'];
const mapContainerStyle = {
    width: '100%',
    height: '400px',
    borderRadius: '8px',
    marginBottom: '15px'
};
const defaultCenter = { lat: 38.9637, lng: 35.2433 }; // Default to central Turkey

// --- Start of Modal Component (Includes Map Integration) ---
const EditPlaceModal = ({ initialPlace, onClose, onSave }) => {
    const isEditMode = !!initialPlace;
    const modalTitle = isEditMode ? `Edit Place: ${initialPlace.name}` : 'Add New Place';

    const [name, setName] = useState(initialPlace?.name || '');
    const [address, setAddress] = useState(initialPlace?.address || '');
    // Coordinates state: Ensure parsing handles string/number and defaults
    const [coords, setCoords] = useState({
        lat: parseFloat(initialPlace?.latitude) || defaultCenter.lat,
        lng: parseFloat(initialPlace?.longitude) || defaultCenter.lng,
    });

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: "AIzaSyDuv3RzBQfBbpYD-x0ThBbU4plfkaayDP4", // 🚨 REPLACE THIS WITH YOUR ACTUAL API KEY
        libraries,
    });

    // Function to reverse geocode (get address from coordinates)
    const reverseGeocode = useCallback(async (lat, lng) => {
        if (!isLoaded) return;
        
        const geocoder = new window.google.maps.Geocoder();
        const latlng = { lat: parseFloat(lat), lng: parseFloat(lng) };

        geocoder.geocode({ location: latlng }, (results, status) => {
            if (status === 'OK' && results[0]) {
                setAddress(results[0].formatted_address); 
                toast.info('Address updated from map marker position.');
            } else {
                console.error('Geocoder failed due to: ' + status);
                toast.warn('Could not reverse geocode address for marker location.');
            }
        });
    }, [isLoaded]);


    const handleMapClick = useCallback((event) => {
        const newLat = event.latLng.lat();
        const newLng = event.latLng.lng();
        setCoords({ lat: newLat, lng: newLng });
        
        // Optionally reverse geocode on click
        reverseGeocode(newLat, newLng);

    }, [reverseGeocode]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!name || !address || !coords.lat || !coords.lng) {
            toast.error('All fields and a map location must be set.');
            return;
        }
        
        const placePayload = {
            name,
            address,
            latitude: coords.lat,
            longitude: coords.lng,
        };

        if (isEditMode) {
            placePayload.id = initialPlace.id;
        }

        onSave(placePayload);
        onClose();
    };

    if (loadError) return <div>Error loading maps</div>;
    if (!isLoaded) return <div className="loading-message">Loading Maps...</div>;

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>{modalTitle}</h2>
                
                {/* Google Map Section */}
                <div className="map-section">
                    <GoogleMap
                        mapContainerStyle={mapContainerStyle}
                        zoom={10}
                        center={coords} // Center the map on the current coords
                        onClick={handleMapClick}
                    >
                        <Marker 
                            position={coords} 
                            // Make marker draggable and update coords on drag end
                            draggable={true}
                            onDragEnd={(event) => handleMapClick(event)} 
                        />
                    </GoogleMap>
                    <small style={{ display: 'block', marginBottom: '10px' }}>
                        *Click or drag the marker on the map to select the exact location.
                    </small>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <label>
                        Name:
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required/>
                    </label>
                    <label>
                        Address (Editable):
                        <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required/>
                    </label>
                    <label>
                        Latitude:
                        <input type="text" value={coords.lat.toFixed(6)} readOnly />
                    </label>
                    <label>
                        Longitude:
                        <input type="text" value={coords.lng.toFixed(6)} readOnly />
                    </label>
                    
                    <div className="modal-actions">
                        <button type="submit" className="action-btn edit-btn">
                            {isEditMode ? 'Save Changes' : 'Add Place'}
                        </button>
                        <button type="button" onClick={onClose} className="action-btn delete-btn">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
// --- End of Modal Component ---


// --- Main Places Component ---
function Places() {
    // places is correctly initialized to []
    const [places, setPlaces] = useState([]); 
    const [isLoading, setIsLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState('');
    const [sortColumn, setSortColumn] = useState('id');
    const [sortOrder, setSortOrder] = useState('asc');
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlace, setEditingPlace] = useState(null); 

    const loadPlaces = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await fetchPlaces(search, sortColumn, sortOrder, page, pageSize); 
            setPlaces(data.data);
            setTotalCount(data.count);
        } catch (err) {
            toast.error(err.message || 'Failed to fetch places.');
            setPlaces([]); // IMPORTANT: Always reset to empty array on failure
            setTotalCount(0);
        } finally {
            setIsLoading(false);
        }
    }, [search, sortColumn, sortOrder, page, pageSize]); 

    useEffect(() => {
        loadPlaces();
    }, [loadPlaces]); 

    // --- Table Handlers (omitted for brevity, no changes needed) ---
    const handleSort = (column) => {
        setPage(1); 
        if (sortColumn === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortColumn(column);
            setSortOrder('asc');
        }
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1); 
    };

    // --- Modal/CRUD State Handlers (omitted for brevity, no changes needed) ---
    const handleAdd = () => {
        setEditingPlace(null); 
        setIsModalOpen(true);
    };
    
    const handleEdit = (placeId) => {
        const placeToEdit = places.find(p => p.id === placeId);
        if (placeToEdit) {
            setEditingPlace(placeToEdit); 
            setIsModalOpen(true);     
        }
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPlace(null);
    }

    // --- API Handlers (omitted for brevity, no changes needed) ---
    
    const handleSaveEdit = async (updatedPlace) => {
        try {
            await updatePlace(updatedPlace); 
            setPlaces(prevPlaces => 
                prevPlaces.map(p => p.id === updatedPlace.id ? { ...p, ...updatedPlace } : p)
            );
            toast.success(`Place ${updatedPlace.name} updated successfully!`);
        } catch (err) {
            toast.error(err.message || 'Failed to update place.');
        }
    }

    const handleSaveAdd = async (newPlacePayload) => {
        try {
            await addPlace(newPlacePayload); 
            setPage(1);
            await loadPlaces(); 
            toast.success(`New place ${newPlacePayload.name} added successfully!`);
        } catch (err) {
            toast.error(err.message || 'Failed to add place.');
        }
    }

    const handleSave = (payload) => {
        if (payload.id) {
            handleSaveEdit(payload);
        } else {
            handleSaveAdd(payload);
        }
    }

    const handleDelete = async (placeId, placeName) => {
        if (window.confirm(`Are you sure you want to delete place: ${placeName} (ID: ${placeId})?`)) {
            try {
                await deletePlace(placeId); 
                setPlaces(prevPlaces => prevPlaces.filter(p => p.id !== placeId));
                setTotalCount(prevCount => prevCount - 1); 
                toast.success(`Place ${placeName} deleted successfully.`); 
                
                if (places.length === 1 && page > 1) {
                    setPage(prevPage => prevPage - 1);
                } else {
                    loadPlaces(); 
                }
            } catch (err) {
                toast.error(err.message || 'Failed to delete place.');
            }
        }
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div>
            <ToastContainer position="top-right" autoClose={5000} />

            <h1>📍 Place Management</h1>
            
            <div className="table-controls">
                
                <div className="filter-group">
                    <input
                        type="text"
                        className="table-search-input"
                        placeholder="Search places by name or address..."
                        value={search}
                        onChange={handleSearchChange}
                    />
                </div>

                <button className="action-btn add-btn" onClick={handleAdd}>
                    Add New Place
                </button>
            </div>

            {isLoading ? (
                <div className="loading-message">...Loading Places</div>
            ) : (
                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('id')}>ID{sortColumn === 'id' && (<span className="sort-indicator">{sortOrder === 'asc' ? '▲' : '▼'}</span>)}</th>
                                <th onClick={() => handleSort('name')}>Name{sortColumn === 'name' && (<span className="sort-indicator">{sortOrder === 'asc' ? '▲' : '▼'}</span>)}</th>
                                <th>Address</th> 
                                <th>Coordinates</th>
                                <th>Actions</th> 
                            </tr>
                        </thead>
                        <tbody>
                            {/* ✅ FIX APPLIED: Ensure places is truthy before checking length.
                                This defends against 'undefined' state from unexpected re-renders or data issues.
                            */}
                            {places && places.length > 0 ? (
                                places.map((place) => (
                                    <tr key={place.id}>
                                        <td>{place.id}</td>
                                        <td>{place.name}</td>
                                        <td>{place.address}</td> 
                                        <td>{place.latitude}, {place.longitude}</td>
                                        <td className="actions-cell">
                                            <button className="action-btn edit-btn" onClick={() => handleEdit(place.id)}>Edit</button>
                                            <button className="action-btn delete-btn" onClick={() => handleDelete(place.id, place.name)}>Delete</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center' }}>No places found.</td> 
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ✅ FIX APPLIED: Ensure places is truthy before checking length in pagination. 
            */}
            {!isLoading && places && places.length > 0 && (
                <div className="table-pagination">
                    <button className="pagination-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
                    <span>Page {page} of {totalPages} (Total Places: {totalCount})</span>
                    <button className="pagination-btn" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            )}

            {isModalOpen && (
                <EditPlaceModal 
                    initialPlace={editingPlace} 
                    onClose={handleCloseModal}
                    onSave={handleSave} 
                />
            )}
        </div>
    );
}

export default Places;