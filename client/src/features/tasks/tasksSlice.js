import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { taskService } from "../../services/taskService";
import { getApiErrorMessage } from "../../utils/apiError";
import { extractArray, extractObject } from "../../utils/normalizers";

const initialState = {
  items: [],
  status: "idle",
  mutationStatus: "idle",
  error: null,
  filters: {
    projectId: "",
    status: "",
    q: ""
  }
};

export const fetchTasks = createAsyncThunk(
  "tasks/fetchTasks",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await taskService.getTasks(params);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to load tasks"));
    }
  }
);

export const createTask = createAsyncThunk(
  "tasks/createTask",
  async (payload, { rejectWithValue }) => {
    try {
      return await taskService.createTask(payload);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to create task"));
    }
  }
);

export const updateTask = createAsyncThunk(
  "tasks/updateTask",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await taskService.updateTask(id, payload);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to update task"));
    }
  }
);

export const deleteTask = createAsyncThunk(
  "tasks/deleteTask",
  async (taskId, { rejectWithValue }) => {
    try {
      await taskService.deleteTask(taskId);
      return taskId;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to delete task"));
    }
  }
);

const mergeTask = (items, task) => {
  const index = items.findIndex((item) => item._id === task._id);

  if (index === -1) {
    return [task, ...items];
  }

  const nextItems = [...items];
  nextItems[index] = task;
  return nextItems;
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTaskFilters(state, action) {
      state.filters = {
        ...state.filters,
        ...action.payload
      };
    },
    clearTasksError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = extractArray(action.payload, "tasks");
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createTask.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.items = mergeTask(state.items, extractObject(action.payload, "task"));
      })
      .addCase(createTask.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateTask.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.items = mergeTask(state.items, extractObject(action.payload, "task"));
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(deleteTask.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.items = state.items.filter((item) => item._id !== action.payload);
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      });
  }
});

export const { clearTasksError, setTaskFilters } = tasksSlice.actions;
export default tasksSlice.reducer;
