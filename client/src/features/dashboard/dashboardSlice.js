import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { dashboardService } from "../../services/dashboardService";
import { getApiErrorMessage } from "../../utils/apiError";

const initialState = {
  overview: {
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    assignedTasks: []
  },
  status: "idle",
  error: null
};

export const fetchDashboard = createAsyncThunk(
  "dashboard/fetchDashboard",
  async (_, { rejectWithValue }) => {
    try {
      return await dashboardService.getOverview();
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to load dashboard"));
    }
  }
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.overview = {
          ...state.overview,
          ...action.payload
        };
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default dashboardSlice.reducer;

