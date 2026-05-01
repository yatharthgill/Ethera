import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { authService } from "../../services/authService";
import { getApiErrorMessage } from "../../utils/apiError";
import { authStorage } from "../../utils/storage";

const storedToken = authStorage.getToken();
const storedUser = authStorage.getUser();

const initialState = {
  user: storedUser,
  token: storedToken,
  status: "idle",
  error: null,
  initialized: !storedToken
};

export const signupUser = createAsyncThunk(
  "auth/signupUser",
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.signup(payload);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to sign up"));
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.login(payload);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to log in"));
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      return await authService.me();
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Session expired"));
    }
  }
);

const persistSession = (state, payload) => {
  const token = payload.token || payload.accessToken;
  const user = payload.user || payload;

  if (token) {
    state.token = token;
    authStorage.setToken(token);
  }

  if (user?._id || user?.email) {
    state.user = user;
    authStorage.setUser(user);
  }

  state.initialized = true;
  state.error = null;
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = "idle";
      state.error = null;
      state.initialized = true;
      authStorage.clear();
    },
    clearAuthError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(signupUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        persistSession(state, action.payload);
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
        state.initialized = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        persistSession(state, action.payload);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        persistSession(state, action.payload);
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
        state.user = null;
        state.token = null;
        state.initialized = true;
        authStorage.clear();
      });
  }
});

export const { clearAuthError, logout } = authSlice.actions;
export default authSlice.reducer;

