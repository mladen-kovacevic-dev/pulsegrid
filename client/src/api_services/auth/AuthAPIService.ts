import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { AuthResponse } from "../../types/auth/AuthResponse";
import type { IAuthAPIService } from "./IAuthAPIService";

const BASE = import.meta.env.VITE_API_URL + "auth";
const apiClient = axios.create({ baseURL: import.meta.env.VITE_API_URL });

apiClient.interceptors.request.use((config) => {
  const token = readItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const err = (e: Error, fallback: string): AuthResponse => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const authApi: IAuthAPIService = {
  async login(username, password) {
    return apiClient
      .post<AuthResponse>(`${BASE}/login`, { username, password })
      .then((r) => r.data)
      .catch((e) => err(e, "Greska prilikom prijave."));
  },
  async register(username, email, password, role, fullName, avatar) {
    return apiClient
      .post<AuthResponse>(`${BASE}/register`, { username, email, password, role, fullName: fullName ?? null, avatar: avatar ?? null })
      .then((r) => r.data)
      .catch((e) => err(e, "Greska prilikom registracije."));
  },
};
