import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import userReducer from '../features/user/userSlice'; 
// Import your root reducer (which you'll create next)
// import rootReducer from './rootReducer';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer, 
    dashboard: userReducer,
    // A place to add all your individual "slice" reducers
    // counter: counterReducer,
    // users: usersReducer
  },
});