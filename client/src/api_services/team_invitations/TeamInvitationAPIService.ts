import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { TeamInvitationDto } from "../../models/team_invitations/TeamInvitationDto";
import type { ApiResponse, ITeamInvitationAPIService } from "./ITeamInvitationAPIService";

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

export const teamInvitationsApi: ITeamInvitationAPIService = {
  async getMine() {
    return apiClient
      .get<ApiResponse<TeamInvitationDto[]>>("team-invitations/me")
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load team invitations"));
  },

  async create(teamId, payload) {
    return apiClient
      .post<ApiResponse<TeamInvitationDto>>(`teams/${teamId}/invitations`, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to create team invitation"));
  },

  async updateStatus(invitationId, payload) {
    return apiClient
      .patch<ApiResponse<TeamInvitationDto>>(
        `team-invitations/${invitationId}/status`,
        payload
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update team invitation status"));
  },
};