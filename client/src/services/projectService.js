import { api } from "./api";

export const projectService = {
  async getProjects(params = {}) {
    const { data } = await api.get("/projects", { params });
    return data;
  },
  async getProject(id) {
    const { data } = await api.get(`/projects/${id}`);
    return data;
  },
  async createProject(payload) {
    const { data } = await api.post("/projects", payload);
    return data;
  },
  async updateProject(id, payload) {
    const { data } = await api.put(`/projects/${id}`, payload);
    return data;
  },
  async deleteProject(id) {
    const { data } = await api.delete(`/projects/${id}`);
    return data;
  },
  async addMembers(id, payload) {
    const { data } = await api.post(`/projects/${id}/members`, payload);
    return data;
  }
};

