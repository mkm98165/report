import axios, { AxiosInstance } from "axios";
import { getAccessToken, clearTokens } from "@/lib/storage";
import { AUTH_LOGIN } from "@/config/routePaths";

const httpClient: AxiosInstance = axios.create({
  baseURL: "/api/v1", // must match Flask route prefix
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token (if present)
httpClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global 401 handling (auto logout)
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      try {
        clearTokens();
      } catch {
        // ignore
      }
      window.location.replace(AUTH_LOGIN);
    }
    return Promise.reject(error);
  }
);

export default httpClient;
