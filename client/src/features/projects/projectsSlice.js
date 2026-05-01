import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import { projectService } from "../../services/projectService";
import { getApiErrorMessage } from "../../utils/apiError";
import { extractArray, extractObject } from "../../utils/normalizers";

const initialState = {
  items: [],
  selectedProject: null,
  status: "idle",
  detailsStatus: "idle",
  mutationStatus: "idle",
  error: null,
  search: ""
};

export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (params = {}, { rejectWithValue }) => {
    try {
      return await projectService.getProjects(params);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to load projects"));
    }
  }
);

export const fetchProjectById = createAsyncThunk(
  "projects/fetchProjectById",
  async (projectId, { rejectWithValue }) => {
    try {
      return await projectService.getProject(projectId);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to load project"));
    }
  }
);

export const createProject = createAsyncThunk(
  "projects/createProject",
  async (payload, { rejectWithValue }) => {
    try {
      return await projectService.createProject(payload);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to create project"));
    }
  }
);

export const updateProject = createAsyncThunk(
  "projects/updateProject",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await projectService.updateProject(id, payload);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to update project"));
    }
  }
);

export const deleteProject = createAsyncThunk(
  "projects/deleteProject",
  async (projectId, { rejectWithValue }) => {
    try {
      await projectService.deleteProject(projectId);
      return projectId;
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to delete project"));
    }
  }
);

export const addProjectMembers = createAsyncThunk(
  "projects/addProjectMembers",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await projectService.addMembers(id, payload);
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, "Failed to update members"));
    }
  }
);

const mergeProject = (items, project) => {
  const index = items.findIndex((item) => item._id === project._id);

  if (index === -1) {
    return [project, ...items];
  }

  const nextItems = [...items];
  nextItems[index] = project;
  return nextItems;
};

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setProjectsSearch(state, action) {
      state.search = action.payload;
    },
    clearProjectsError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = extractArray(action.payload, "projects");
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchProjectById.pending, (state) => {
        state.detailsStatus = "loading";
        state.error = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        const project = extractObject(action.payload, "project");
        state.detailsStatus = "succeeded";
        state.selectedProject = project;
        state.items = mergeProject(state.items, project);
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.detailsStatus = "failed";
        state.error = action.payload;
      })
      .addCase(createProject.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        const project = extractObject(action.payload, "project");
        state.mutationStatus = "succeeded";
        state.items = mergeProject(state.items, project);
      })
      .addCase(createProject.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(updateProject.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const project = extractObject(action.payload, "project");
        state.mutationStatus = "succeeded";
        state.selectedProject =
          state.selectedProject?._id === project._id ? project : state.selectedProject;
        state.items = mergeProject(state.items, project);
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(addProjectMembers.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(addProjectMembers.fulfilled, (state, action) => {
        const project = extractObject(action.payload, "project");
        state.mutationStatus = "succeeded";
        state.selectedProject = project;
        state.items = mergeProject(state.items, project);
      })
      .addCase(addProjectMembers.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      })
      .addCase(deleteProject.pending, (state) => {
        state.mutationStatus = "loading";
        state.error = null;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.mutationStatus = "succeeded";
        state.items = state.items.filter((item) => item._id !== action.payload);
        if (state.selectedProject?._id === action.payload) {
          state.selectedProject = null;
        }
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.mutationStatus = "failed";
        state.error = action.payload;
      });
  }
});

export const { clearProjectsError, setProjectsSearch } = projectsSlice.actions;
export default projectsSlice.reducer;

