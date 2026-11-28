import type { UserDto } from "../../models/user/UserTypes";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IUsersAPIService {
  getAll(): Promise<ApiResponse<UserDto[]>>;
  getById(id: number): Promise<ApiResponse<UserDto>>;
  getProfile(id: number): Promise<ApiResponse<UserDto>>;
  updateMe(payload: { username: string; email: string; fullName?: string | null; avatar?: string | null }): Promise<ApiResponse<void>>;
  deactivate(id: number): Promise<ApiResponse<void>>;
  searchByUsername(query: string): Promise<ApiResponse<UserDto[]>>;
  changeRole(id: number, role: string): Promise<ApiResponse<void>>;
}