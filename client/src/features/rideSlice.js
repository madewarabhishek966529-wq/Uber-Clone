import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { axiosInstance } from '../services/api';

export const estimateFare = createAsyncThunk('rides/estimate', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/rides/estimate', payload);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Could not estimate fare');
  }
});

export const bookRide = createAsyncThunk('rides/book', async (payload, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/rides/book', payload);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Could not book ride');
  }
});

export const fetchRideHistory = createAsyncThunk('rides/history', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/passengers/rides');
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Could not load rides');
  }
});

export const cancelRide = createAsyncThunk('rides/cancel', async (rideId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/rides/${rideId}/cancel`);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Could not cancel ride');
  }
});

const rideSlice = createSlice({
  name: 'rides',
  initialState: {
    estimate: null,
    currentRide: null,
    history: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearEstimate: (state) => {
      state.estimate = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(estimateFare.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(estimateFare.fulfilled, (state, action) => {
        state.loading = false;
        state.estimate = action.payload;
      })
      .addCase(estimateFare.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(bookRide.fulfilled, (state, action) => {
        state.currentRide = action.payload;
        state.estimate = null;
      })
      .addCase(fetchRideHistory.fulfilled, (state, action) => {
        state.history = action.payload || [];
      })
      .addCase(cancelRide.fulfilled, (state, action) => {
        state.currentRide = action.payload;
        state.history = state.history.map((ride) =>
          ride._id === action.payload._id ? action.payload : ride
        );
      });
  },
});

export const { clearEstimate } = rideSlice.actions;
export default rideSlice.reducer;
