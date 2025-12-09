// src/components/Login.js
import React, { useEffect } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { login, reset } from '../features/auth/authSlice';
import { toast } from 'react-toastify';

// Validation Schema using Yup (same as before)
const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email address').required('Email is required'),
  password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Select state from the Redux store
  const { isAuthenticated, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  
  const formik = useFormik({
    initialValues: { email: 'admin@admin.com', password: '12345678' },
    validationSchema: LoginSchema,
    onSubmit: (values, { setSubmitting }) => {
        // Dispatch the async thunk, which handles the API call
        dispatch(login(values));
        // Resetting submitting is safe here, as isLoading state handles visual feedback
        setSubmitting(false); 
    },
  });
  
  // Effect to handle navigation and error messages
  useEffect(() => {
    if (isError) {
      // FIX: Use the dynamic message from the Redux store (message)
      toast.error(message); // CHANGED THIS LINE
      console.error('Login Error:', message); 
    }

    if (isSuccess || isAuthenticated) {
      // Redirect to dashboard on success
      navigate('/', { replace: true });
    }

    // Reset status flags after handling the result
    // This is crucial to clear the 'isError' flag after the toast is shown
    dispatch(reset());
    
  }, [isAuthenticated, isError, isSuccess, message, navigate, dispatch]);
  
  // If the user is already authenticated (e.g., on page load), redirect them
  // This must be placed after all hook calls (useNavigate, useSelector, useFormik)
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  
  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Admin Login</h2>
        {/* <p>Use: admin@manektech.com / 12345678</p> */}
        <form onSubmit={formik.handleSubmit}>
          
          {/* Display Redux error message */}
          {isError && <div className="form-error">{message}</div>} 

          {/* Email Input */}
          <div className="form-group">
            <input
              type="email"
              name="email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              placeholder="Email Address"
              className="form-input"
            />
            {formik.touched.email && formik.errors.email && (
              <div className="form-error">{formik.errors.email}</div>
            )}
          </div>

          {/* Password Input */}
          <div className="form-group">
            <input
              type="password"
              name="password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
              placeholder="Password"
              className="form-input"
            />
            {formik.touched.password && formik.errors.password && (
              <div className="form-error">{formik.errors.password}</div>
            )}
          </div>
          
          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={formik.isSubmitting || isLoading} 
            className="login-button"
          >
            {isLoading ? 'Logging In...' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;