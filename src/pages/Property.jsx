// src/pages/Properties/Properties.jsx
import React, { useState, useEffect, useCallback } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { 
    fetchProperties, 
    addProperty, 
    updateProperty, 
    deleteProperty 
} from "../services/propertyService";

import { fetchUsers } from "../services/userService";

// --- Modal Component for Add/Edit Property ---
const EditPropertyModal = ({ initialProperty, onClose, onSave, landlords, tenants }) => {
    const isEditMode = !!initialProperty;
    const modalTitle = isEditMode ? `Edit Property: ${initialProperty.name}` : "Add New Property";

    const [name, setName] = useState(initialProperty?.name || "");
    const [address, setAddress] = useState(initialProperty?.address || "");
    const [rent, setRent] = useState(initialProperty?.rent || "");
    const [type, setType] = useState(initialProperty?.type || "");
    const [propertyStatus, setPropertyStatus] = useState(initialProperty?.property_status || "vacant");
    const [landlordId, setLandlordId] = useState(parseInt(initialProperty?.landlord?.id || ""));
   
    const [tenantId, setTenantId] = useState(initialProperty?.tenant?.id || "");
     console.log(landlordId,"landlordId" , tenantId)

    // Images state
    const [existingImages, setExistingImages] = useState(initialProperty?.images || []);
    const [newImages, setNewImages] = useState([]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!name || !address || !rent || !type || !landlordId) {
            toast.error("Please fill all mandatory fields (Name, Address, Rent, Type, Landlord).");
            return;
        }

        const payload = {
            name,
            address,
            rent,
            type,
            property_status: propertyStatus,
            landlord_id: landlordId,
            tenant_id: tenantId || null,
            existing_images: existingImages.map(img => img.id),
            new_images: newImages
        };

        if (isEditMode) payload.id = initialProperty.id;

        onSave(payload);
        onClose();
    };

    const handleImageChange = (e) => {
        setNewImages([...newImages, ...e.target.files]);
    };

    const handleDeleteExistingImage = (index) => {
        const updatedImages = [...existingImages];
        updatedImages.splice(index, 1);
        setExistingImages(updatedImages);
    };
    

    const handleDeleteNewImage = (index) => {
        const updatedNewImages = [...newImages];
        updatedNewImages.splice(index, 1);
        setNewImages(updatedNewImages);
    };

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>{modalTitle}</h2>
                <form onSubmit={handleSubmit}>
                    <label>
                        Name:
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required/>
                    </label>
                    <label>
                        Address:
                        <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required/>
                    </label>
                    <label>
                        Rent:
                        <input type="number" value={rent} onChange={(e) => setRent(e.target.value)} required/>
                    </label>
                    <label>
                        Type:
                        <input type="text" value={type} onChange={(e) => setType(e.target.value)} required/>
                    </label>
                    <label>
                    
                        <select value={propertyStatus} onChange={(e) => setPropertyStatus(e.target.value)} required hidden>
                            <option value="vacant">Vacant</option>
                            <option value="rented">Rented</option>
                            <option value="paid">Paid</option>
                            <option value="unpaid">Unpaid</option>
                        </select>
                    </label>
                    <label>
                        Landlord:
                        <select value={landlordId || ""} onChange={(e) => setLandlordId(e.target.value)} required>
                            <option value="">Select Landlord</option>
                            {landlords.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                    </label>
                    <label>
                        Tenant:
                        <select value={tenantId || ""} onChange={(e) => setTenantId(e.target.value)}>
                            <option value="">Select Tenant</option>
                            {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </label>

                    {/* Existing images preview */}
                    {existingImages.length > 0 && (
                    <div className="image-gallery-section">
                        <h3>Existing Images (Keep/Delete)</h3>
                        <div className="image-gallery"> {/* New container for gallery layout */}
                            {existingImages.map((img, index) => (
                                <div key={img.id || index} className="image-gallery-item">
                                    <img 
                                        // FIX: Ensure API base URL is prepended for existing images
                                        src={process.env.REACT_APP_API_BASE_URL + img.image_url} 
                                        alt={`Property ${index}`} 
                                        className="gallery-image"
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => handleDeleteExistingImage(index)} 
                                        className="delete-overlay-btn" // New class for overlay styling
                                        title="Remove existing image"
                                    >
                                        &times; {/* Use a simple X character for delete */}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* New images preview (EDITED) */}
                {newImages.length > 0 && (
                    <div className="image-gallery-section">
                        <h3>New Images (Ready for Upload)</h3>
                        <div className="image-gallery"> {/* Reusing the same gallery layout */}
                            {newImages.map((file, index) => (
                                <div key={index} className="image-gallery-item">
                                    <img 
                                        src={URL.createObjectURL(file)} 
                                        alt={`New ${index}`} 
                                        className="gallery-image"
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => handleDeleteNewImage(index)} 
                                        className="delete-overlay-btn"
                                        title="Remove new file"
                                    >
                                        &times;
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Add New Images input (IMPROVED LABEL) */}
                <label className="file-upload-label">
                     Add New Images:
                    <input type="file" multiple onChange={handleImageChange} className="file-input-hidden" />
                   <span className="action-btn edit-btn file-input-custom-btn">Select Files</span> 

                </label>

                    <div className="modal-actions">
                        <button type="submit" className="action-btn edit-btn">{isEditMode ? "Save Changes" : "Add Property"}</button>
                        <button type="button" onClick={onClose} className="action-btn delete-btn">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Main Properties Component ---
function Properties() {
    const [properties, setProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [landlordFilter, setLandlordFilter] = useState("");
    const [tenantFilter, setTenantFilter] = useState("");

    const [sortColumn, setSortColumn] = useState("id");
    const [sortOrder, setSortOrder] = useState("asc");
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProperty, setEditingProperty] = useState(null);

    const [landlords, setLandlords] = useState([]);
    const [tenants, setTenants] = useState([]);

    const loadUsersForDropdown = useCallback(async () => {
        try {
            const landlordData = await fetchUsers("", "id", "asc", 1, 1000, "landlord");
            const tenantData = await fetchUsers("", "id", "asc", 1, 1000, "tenant");
            setLandlords(landlordData.users || []);
            setTenants(tenantData.users || []);
        } catch (err) {
            console.error("Failed to load users for dropdowns", err);
        }
    }, []);

    const loadProperties = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await fetchProperties(search, sortColumn, sortOrder, page, pageSize);
            let filtered = data.data || [];
            if (statusFilter) filtered = filtered.filter(p => p.property_status === statusFilter);
            if (landlordFilter) filtered = filtered.filter(p => p.landlord?.id === parseInt(landlordFilter));
            if (tenantFilter) filtered = filtered.filter(p => p.tenant?.id === parseInt(tenantFilter));

            setProperties(filtered);
            setTotalCount(filtered.length);
        } catch (err) {
            toast.error(err.message || "Failed to fetch properties.");
            setProperties([]);
            setTotalCount(0);
        } finally {
            setIsLoading(false);
        }
    }, [search, sortColumn, sortOrder, page, pageSize, statusFilter, landlordFilter, tenantFilter]);

    useEffect(() => {
        loadUsersForDropdown();
    }, [loadUsersForDropdown]);

    useEffect(() => {
        loadProperties();
    }, [loadProperties]);

    const handleSort = (column) => {
        setPage(1);
        if (sortColumn === column) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortColumn(column);
            setSortOrder("asc");
        }
    };

    const handleAdd = () => {
        setEditingProperty(null);
        setIsModalOpen(true);
    };

    const handleEdit = (propertyId) => {
        const prop = properties.find(p => p.id === propertyId);
        if (prop) {
            setEditingProperty(prop);
            setIsModalOpen(true);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProperty(null);
    };

    const handleSave = async (payload) => {
        try {
            if (payload.id) {
                await updateProperty(payload.id, payload, payload.new_images);
                toast.success(`Property ${payload.name} updated successfully.`);
            } else {
                await addProperty(payload, payload.new_images);
                toast.success(`Property ${payload.name} added successfully.`);
            }
            loadProperties();
        } catch (err) {
            toast.error(err.message || "Failed to save property.");
        }
    };

    const handleDelete = async (propertyId, propertyName) => {
        if (window.confirm(`Are you sure you want to delete property ${propertyName}?`)) {
            try {
                await deleteProperty(propertyId);
                toast.success(`Property ${propertyName} deleted successfully.`);
                loadProperties();
            } catch (err) {
                toast.error(err.message || "Failed to delete property.");
            }
        }
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div>
            <ToastContainer position="top-right" autoClose={5000} />

            <h1>🏠 Property Management</h1>

            <div className="table-controls">
                <div className="filter-group">
                    <input 
                        type="text" 
                        placeholder="Search property by name..." 
                        value={search} 
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }} 
                        className="table-search-input"
                    />
                    <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="form-select" >
                        <option value="">All Statuses</option>
                        <option value="vacant">Vacant</option>
                        <option value="rented">Rented</option>
                        <option value="paid">Paid</option>
                        <option value="unpaid">Unpaid</option>
                    </select>
                    <select value={landlordFilter} onChange={(e) => { setLandlordFilter(e.target.value); setPage(1); }} className="form-select">
                        <option value="">All Landlords</option>
                        {landlords.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                    <select value={tenantFilter} onChange={(e) => { setTenantFilter(e.target.value); setPage(1); }} className="form-select">
                        <option value="">All Tenants</option>
                        {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                </div>
                <button className="action-btn add-btn" onClick={handleAdd}>Add New Property</button>
            </div>

            {isLoading ? (
                <div className="loading-message">Loading properties...</div>
            ) : (
                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('id')}>ID{sortColumn==='id' && (sortOrder==='asc'?'▲':'▼')}</th>
                                <th onClick={() => handleSort('name')}>Name{sortColumn==='name' && (sortOrder==='asc'?'▲':'▼')}</th>
                                <th>Type</th>
                                <th>Rent</th>
                                <th>Status</th>
                                <th>Landlord</th>
                                <th>Tenant</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {properties.length > 0 ? properties.map(p => (
                                <tr key={p.id}>
                                    <td>{p.id}</td>
                                    <td>{p.name}</td>
                                    <td>{p.type}</td>
                                    <td>{p.rent}</td>
                                    <td>{p.property_status}</td>
                                    <td>{p.landlord?.name}</td>
                                    <td>{p.tenant?.name || "-"}</td>
                                    <td>
                                        <button className="action-btn edit-btn" onClick={() => handleEdit(p.id)}>Edit</button>
                                        <button className="action-btn delete-btn" onClick={() => handleDelete(p.id, p.name)}>Delete</button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="8" style={{ textAlign:'center' }}>No properties found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {!isLoading && properties.length > 0 && (
                <div className="table-pagination">
                    <button className="pagination-btn" disabled={page===1} onClick={() => setPage(page-1)}>Prev</button>
                    <span>Page {page} of {totalPages} (Total: {totalCount})</span>
                    <button className="pagination-btn" disabled={page>=totalPages} onClick={() => setPage(page+1)}>Next</button>
                </div>
            )}

            {isModalOpen && (
                <EditPropertyModal 
                    initialProperty={editingProperty} 
                    onClose={handleCloseModal} 
                    onSave={handleSave}
                    landlords={landlords}
                    tenants={tenants}
                />
            )}
        </div>
    );
}

export default Properties;
