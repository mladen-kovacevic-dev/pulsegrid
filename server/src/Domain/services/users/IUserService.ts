import { UserDto } from "../../DTOs/users/UserDto";

export interface IUserService {
  getAll(): Promise<UserDto[]>;
  getById(id: number): Promise<UserDto | null>;
  update(id: number, username: string, email: string, fullName?: string | null, avatar?: string | null): Promise<boolean>;
  deactivate(id: number): Promise<boolean>;
  searchByUsername(query: string): Promise<UserDto[]>;
  changeRole(id: number, role: string): Promise<boolean>;
}