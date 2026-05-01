import { api } from "./api";

export const userService = {
  async getUsers(params = {}) {
    const { data } = await api.get("/users", { params });
    return data;
  }
};

