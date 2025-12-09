// src/pages/Users/Users.jsx (Updated with Delete API, Role Dropdown, and Listing)
import React, { useState, useEffect, useCallback } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import all user service functions
import { fetchUsers, updateUser, addUser, deleteUser } from '../services/userService'; 

// --- Start of Modal Component (Updated for Password Fields and Toast Validation) ---
const EditUserModal = ({ initialUser, onClose, onSave }) => {
    // Determine if we are in Add or Edit mode
    const isEditMode = !!initialUser;
    const modalTitle = isEditMode ? `Edit User: ${initialUser.name || 'ID: ' + initialUser.id}` : 'Add New User';

    // Set initial state from the prop or default to empty strings
    const [name, setName] = useState(initialUser?.name || '');
    const [email, setEmail] = useState(initialUser?.email || '');
    const [phoneNumber, setPhoneNumber] = useState(initialUser?.phone_number || '');
    const [address, setAddress] = useState(initialUser?.address || '');
    const [turkishId, setTurkishId] = useState(initialUser?.turkish_id || '');
    // State for Role (Default to 'tenant' if adding, or use existing role)
    const [role, setRole] = useState(initialUser?.role || 'tenant'); 
    
    // State for password fields (only relevant for Add mode now)
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isEditMode) {
            // Add Mode: Validate Password Match and Length
            if (password !== confirmPassword) {
                toast.error('Password and Confirm Password must match.'); 
                return; 
            }
            if (password.length < 6) {
                toast.error('Password must be at least 6 characters long.');
                return; 
            }
        } 
        
        // Removed Edit Mode password validation block completely.
        
        const userPayload = {
            name,
            email,
            phone_number: phoneNumber,
            address,
            turkish_id: turkishId,
            role, // Include role in payload
        };

        if (isEditMode) {
            // Include ID and ONLY the non-password fields for Edit operation
            userPayload.id = initialUser.id; 
            // IMPORTANT: The API service for updateUser MUST be able to handle a PATCH request 
            // that doesn't contain the password field. Since you removed the input, 
            // no password logic is needed here for edit mode.
        } else {
            // For ADD mode, password is required and already validated
            userPayload.password = password;
        }
        
        onSave(userPayload); 
        onClose(); 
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
                        Email:
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required/>
                    </label>
                    <label>
                        Phone Number:
                        <input type="text" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
                    </label>
                    <label>
                        Address:
                        <input type="text" value={address} onChange={(e) =>setAddress(e.target.value)} />
                    </label>
                    <label>
                        Turkish Id:
                        <input type="text" value={turkishId} onChange={(e) =>setTurkishId(e.target.value)} />
                    </label>
                    
                    <label>
                        Role:
                        <select value={role} onChange={(e) => setRole(e.target.value)} required>
                            <option value="tenant">Tenant</option>
                            <option value="landlord">Landlord</option>
                        </select>
                    </label>

                    {/* -----------------------------------------------------------
                        CONDITIONAL RENDERING FOR PASSWORD FIELDS 
                        The fields only render when NOT in Edit Mode (!isEditMode)
                        -----------------------------------------------------------
                    */}
                    {!isEditMode && (
                        <>
                            <label>
                                Password:
                                <input 
                                    type="password" 
                                    value={password} 
                                    onChange={(e) => setPassword(e.target.value)} 
                                    placeholder="Minimum 6 characters"
                                    required={!isEditMode}
                                />
                            </label>

                            <label>
                                Confirm Password:
                                <input 
                                    type="password" 
                                    value={confirmPassword} 
                                    onChange={(e) => setConfirmPassword(e.target.value)} 
                                    required
                                />
                            </label>
                        </>
                    )}

                    <div className="modal-actions">
                        <button type="submit" className="action-btn edit-btn">
                            {isEditMode ? 'Save Changes' : 'Add User'}
                        </button>
                        <button type="button" onClick={onClose} className="action-btn delete-btn">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
// --- End of Modal Component ---


function Users() {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);

    const [search, setSearch] = useState('');
    // State for role filter (null or 'all' means no filter)
    const [roleFilter, setRoleFilter] = useState(''); 
    const [sortColumn, setSortColumn] = useState('id');
    const [sortOrder, setSortOrder] = useState('asc');
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null); 

    const loadUsers = useCallback(async () => {
        setIsLoading(true);
        try {
            // Pass roleFilter to fetchUsers
            const data = await fetchUsers(search, sortColumn, sortOrder, page, pageSize, roleFilter); 
            setUsers(data.users);
            setTotalCount(data.count);
        } catch (err) {
            toast.error(err.message || 'Failed to fetch users.');
            setUsers([]);
            setTotalCount(0);
        } finally {
            setIsLoading(false);
        }
    }, [search, sortColumn, sortOrder, page, pageSize, roleFilter]); // Dependency added

    useEffect(() => {
        loadUsers();
    }, [loadUsers]); 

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

    // Handler for role dropdown change
    const handleRoleFilterChange = (e) => {
        setRoleFilter(e.target.value);
        setPage(1); // Reset to page 1 when filter changes
    };


    const handleAdd = () => {
        setEditingUser(null); 
        setIsModalOpen(true);
    };
    
    const handleEdit = (userId) => {
        const userToEdit = users.find(u => u.id === userId);
        if (userToEdit) {
            setEditingUser(userToEdit); 
            setIsModalOpen(true);         
        }
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
    }

    // --- API Handlers ---
    
    const handleSaveEdit = async (updatedUser) => {
        try {
            await updateUser(updatedUser); 
            
            // Optimistically update the list 
            setUsers(prevUsers => 
                prevUsers.map(u => u.id === updatedUser.id ? { ...u, ...updatedUser } : u)
            );
            toast.success(`User ${updatedUser.name} updated successfully!`);
        } catch (err) {
            toast.error(err.message || 'Failed to update user.');
        }
    }

    const handleSaveAdd = async (newUserPayload) => {
        try {
            await addUser(newUserPayload); 
            
            // Reload users to include the new one (will respect roleFilter)
            await loadUsers(); 
            toast.success(`New user ${newUserPayload.name} added successfully!`);
            
        } catch (err) {
            toast.error(err.message || 'Failed to add user.');
        }
    }

    const handleSave = (payload) => {
        if (payload.id) {
            handleSaveEdit(payload);
        } else {
            handleSaveAdd(payload);
        }
    }

    // Updated handleDelete to call API
    const handleDelete = async (userId, userName) => {
        if (window.confirm(`Are you sure you want to delete user ${userName} (ID: ${userId})?`)) {
            try {
                await deleteUser(userId); // Call the API
                
                // Remove the user from the local state for immediate UI update
                setUsers(prevUsers => prevUsers.filter(u => u.id !== userId));
                setTotalCount(prevCount => prevCount - 1); // Decrement count
                
                toast.success(`User ${userName} deleted successfully.`); 
                
                // If the current page is now empty, go to the previous page
                if (users.length === 1 && page > 1) {
                    setPage(prevPage => prevPage - 1);
                } else if (users.length === 1 && page === 1 && totalCount > 1) {
                    // Force a reload if the last item on the last page was deleted, 
                    // though the state update above should handle it unless totalCount was exactly 1.
                    loadUsers();
                }
            } catch (err) {
                toast.error(err.message || 'Failed to delete user.');
            }
        }
    };

    // --- Render Logic ---

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div>
            <ToastContainer position="top-right" autoClose={5000} />

            <h1>👥 User Management</h1>
            
            <div className="table-controls">
                
                {/* Wrap the Role Dropdown and Search Input in a filter-group for left-side alignment */}
                <div className="filter-group">
                    {/* Role Dropdown: CHANGE class name to form-select */}
                    

                    <input
                        type="text"
                        className="table-search-input"
                        placeholder="Search users by name/email..."
                        value={search}
                        onChange={handleSearchChange}
                    />
                    <select 
                        className="form-select" // <-- USE form-select
                        value={roleFilter}
                        onChange={handleRoleFilterChange}
                    >
                        <option value="">All Roles</option>
                        <option value="tenant">Tenant</option>
                        <option value="landlord">Landlord</option>
                    </select>
                </div> {/* End of filter-group */}

                {/* Add New User Button remains on the right */}
                <button className="action-btn add-btn" onClick={handleAdd}>
                    Add New User
                </button>
            </div>

            {isLoading ? (
                <div className="loading-message">...Loading Users</div>
            ) : (
                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th onClick={() => handleSort('id')}>ID{sortColumn === 'id' && (<span className="sort-indicator">{sortOrder === 'asc' ? '▲' : '▼'}</span>)}</th>
                                <th onClick={() => handleSort('name')}>Name{sortColumn === 'name' && (<span className="sort-indicator">{sortOrder === 'asc' ? '▲' : '▼'}</span>)}</th>
                                {/* Added Role Column */}
                                <th onClick={() => handleSort('role')}>Role{sortColumn === 'role' && (<span className="sort-indicator">{sortOrder === 'asc' ? '▲' : '▼'}</span>)}</th> 
                                <th onClick={() => handleSort('email')}>Email{sortColumn === 'email' && (<span className="sort-indicator">{sortOrder === 'asc' ? '▲' : '▼'}</span>)}</th>
                                <th>Phone No.</th>
                                <th>Actions</th> 
                            </tr>
                        </thead>
                        <tbody>
                            {users.length > 0 ? (
                                users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.name}</td>
                                        {/* Display Role */}
                                        <td>{user.role}</td> 
                                        <td>{user.email}</td>
                                        <td>{user.phone_number}</td>
                                        <td className="actions-cell">
                                            <button className="action-btn edit-btn" onClick={() => handleEdit(user.id)}>Edit</button>
                                            {/* Pass name to handleDelete for better confirmation message */}
                                            <button className="action-btn delete-btn" onClick={() => handleDelete(user.id, user.name)}>Delete</button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center' }}>No users found.</td> 
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {!isLoading && users.length > 0 && (
                <div className="table-pagination">
                    <button className="pagination-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
                    <span>Page {page} of {totalPages} (Total Users: {totalCount})</span>
                    <button className="pagination-btn" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
            )}

            {isModalOpen && (
                <EditUserModal 
                    initialUser={editingUser} 
                    onClose={handleCloseModal}
                    onSave={handleSave} 
                />
            )}
        </div>
    );
}

export default Users;