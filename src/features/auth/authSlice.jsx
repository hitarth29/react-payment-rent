// src/features/auth/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import authService from '../../services/authService';

// Initial state loads user data from the service layer (Local Storage)
const user = authService.user;

const initialState = {
  user: user ? user : null,
  isAuthenticated: user ? true : false,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: '',
};

// Async Thunk for Login
export const login = createAsyncThunk(
  'users/login',
  async (userData, thunkAPI) => {
    try {
      // Calls the service layer
      return await authService.login(userData);
    } catch (error) {
      const message =
        (error.response && error.response.data && error.response.data.message) ||
        error.message || // Captures the error message thrown by authService
        error.toString();
      // If API fails, reject the value with the error message
      return thunkAPI.rejectWithValue(message); 
    }
  }
);

// Regular Thunk for Logout
export const logout = createAsyncThunk('auth/logout', async () => {
  await authService.logout();
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Utility reducer to clear status flags after display
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Login Reducers ---
      .addCase(login.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.isAuthenticated = true;
        state.user = action.payload; // Payload contains user data + token
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload; // Message from thunkAPI.rejectWithValue
        state.user = null; // Clear user data on rejection
        state.isAuthenticated = false;
      })
      // --- Logout Reducer ---
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const { reset } = authSlice.actions;
export default authSlice.reducer;