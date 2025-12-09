// src/components/AdminLayout.jsx
import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../features/auth/authSlice';

const AdminLayout = () => {
    const dispatch = useDispatch();

    
    const user = useSelector((state) => state.auth.user); 

    // Function to handle logout by dispatching the Redux thunk
    const handleLogout = () => {
        
        dispatch(logout());
        // Redirection should be handled in the main component (e.g., App.js) 
        // or by the routing logic when the user state changes to null.
    };
    
    
    const navLinks = [
      { name: 'Dashboard', path: '/' },
      { name: 'User Management', path: '/users' },
      { name: 'Property', path: '/property' },
      { name: 'Places', path: '/places' },
    ];
 
    return (
      <div className="admin-container">
        {/* --- Sidebar --- */}
        <aside className="sidebar" style={{ position: 'fixed', height: '100vh', overflowY: 'auto' }}>
          <div className="sidebar-header">
            <h3>Admin Panel</h3>
          </div>
          <nav className="sidebar-nav">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                end={link.path === '/'} 
              >
                {link.name}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-footer">
              {/* Optional chaining prevents crashes if user is null */}
              <p>User: {user?.name || 'Guest'}</p> 
              <button onClick={handleLogout} className="logout-button">
                  Logout
              </button>
          </div>
        </aside>
 
        {/* --- Main Content Area --- */}
        {/* Add margin-left to main content to offset the fixed sidebar width */}
        <main className="main-content" style={{ marginLeft: '250px', padding: '20px' }}> 
          <Outlet />
        </main>
      </div>
    );
};

export default AdminLayout;