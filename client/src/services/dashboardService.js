import { api } from "./api";

export const dashboardService = {
  async getOverview() {
    const { data } = await api.get("/dashboard");
    return data;
  }
};

