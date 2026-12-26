import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const authAPI = axios.create({
  baseURL: `${API_URL}/auth`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const authService = {
  register: async (userData) => {
    const response = await authAPI.post("/register", userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await authAPI.post("/login", credentials);
    return response.data;
  },
  googleLogin: async (credential) => {
    const response = await authAPI.post("/google", { credential });
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await authAPI.post("/forgot-password", { email });
    return response.data;
  },

  resetPassword: async (token, password) => {
    const response = await authAPI.post("/reset-password", {
      token,
      password,
    });
    return response.data;
  },
  getMe: async () => {
    const response = await authAPI.get("/me");
    return response.data;
  },

  logout: async () => {
    const response = await authAPI.post("/logout");
    return response.data;
  },
};

export default authService;
