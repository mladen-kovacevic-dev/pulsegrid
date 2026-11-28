import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { TeamMemberDto } from "../../models/team_members/TeamMemberDto";
import type { ApiResponse, ITeamMemberAPIService } from "./ITeamMemberAPIService";

const BASE = import.meta.env.VITE_API_URL;
const apiClient = axios.create({ baseURL: BASE });

apiClient.interceptors.request.use((config) => {
  const token = readItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const err = <T>(e: Error, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const teamMembersApi: ITeamMemberAPIService = {
  async getByTeamId(teamId) {
    return apiClient
      .get<ApiResponse<TeamMemberDto[]>>(`teams/${teamId}/members`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load team members"));
  },

  async add(teamId, payload) {
    return apiClient
      .post<ApiResponse<TeamMemberDto>>(`teams/${teamId}/members`, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to add team member"));
  },
};