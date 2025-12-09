// src/index.js or src/main.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
// 1. Redux Imports
import { store } from './app/store'; 
import { Provider } from 'react-redux';

// 2. Custom Auth Import (REMOVED: AuthProvider is redundant when using Redux)


// 3. Other Imports
import App from './App';
import reportWebVitals from './reportWebVitals';
import './css/App.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
 <React.StrictMode>
  {/* 🌟 Only use the Redux Provider 🌟 */}
  
  {/* 1. Redux Provider (Manages all global state, including authentication) */}
  <Provider store={store}>
   <ToastContainer 
    position="top-right" 
    autoClose={5000} 
    hideProgressBar={false} 
    newestOnTop={false} 
    closeOnClick 
    rtl={false} 
    pauseOnFocusLoss 
    draggable 
    pauseOnHover 
    theme="colored" 
   />
   
   {/* ⚠️ CRITICAL FIX: Move <App /> out of the commented block */}
   <App />
   
  </Provider>
 </React.StrictMode>
);

reportWebVitals();