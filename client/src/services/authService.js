import { api } from "./api";

export const authService = {
  async signup(payload) {
    const { data } = await api.post("/auth/signup", payload);
    return data;
  },
  async login(payload) {
    const { data } = await api.post("/auth/login", payload);
    return data;
  },
  async me() {
    const { data } = await api.get("/auth/me");
    return data;
  }
};

