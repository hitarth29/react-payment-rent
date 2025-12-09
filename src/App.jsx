import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Property from './pages/Property';
import Places from './pages/Places';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Public Route */}
        <Route path="/login" element={<Login />} />

        {/* 2. Protected Routes Group */}
        <Route element={<ProtectedRoute />}>
          
          {/* 3. Protected Routes nested under the AdminLayout */}
          <Route element={<AdminLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<Users />} />
            <Route path="/property" element={<Property />} />
            <Route path="/places" element={<Places />} />
          </Route>
        </Route>
        
        {/* 4. Catch-all for 404 */}
        <Route path="*" element={
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
                <h1>404</h1>
                <p>Page Not Found</p>
            </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;