import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as userService from '../../services/userService'; // Import the service with the new API call

// --- 1. Async Thunk for API Call ---
export const fetchDashboardMetrics = createAsyncThunk(
  'dashboard/fetchMetrics',
  async (_, { rejectWithValue }) => {
    try {
      // Call the newly implemented function in the service layer
      const response = await userService.fetchDashboardMetrics();
      return response;
    } catch (err) {
      // Use the error message from the service or a generic one
      return rejectWithValue(err.message || 'Failed to fetch dashboard metrics');
    }
  }
);

// Note: I renamed this file/slice contextually to better fit the dashboard metrics purpose.
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    // Stores counts like: [{ role: 'tenant', count: 50 }, { role: 'landlord', count: 10 }]
    roleCounts: [], 
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    // Non-async reducers can go here
  },
  extraReducers: (builder) => {
    builder
      // Handle fetching dashboard metrics
      .addCase(fetchDashboardMetrics.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchDashboardMetrics.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.roleCounts = action.payload; // Store the fetched metrics
      })
      .addCase(fetchDashboardMetrics.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload; // Store the error message
      })
      // NOTE: The previous fetchUsers logic has been removed as it seemed to belong 
      // to a separate users-list slice. For a clean dashboard, we only focus on metrics here.
  },
});

// The previous user slice content is moved/removed for a clean dashboard metrics slice.
export default dashboardSlice.reducer;