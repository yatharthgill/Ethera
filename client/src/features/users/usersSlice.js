import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { userService } from "../../services/userService";
import { getApiErrorMessage } from "../../utils/apiError";
import { extractArray } from "../../utils/normalizers";

const initialState = {
  items: [],
  status: "idle",
  error: null
};

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await userService.getUsers(params);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to load users"));
    }
  }
);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = extractArray(action.payload, "users");
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  }
});

export default usersSlice.reducer;

