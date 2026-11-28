import { User } from "../../models/User";

export interface IUserRepository {
  findById(id: number): Promise<User>;
  findByUsername(username: string): Promise<User>;
  findByEmail(email: string): Promise<User>;
  findAll(): Promise<User[]>;
  searchByUsername(query: string): Promise<User[]>;
  create(user: User): Promise<User>;
  update(user: User): Promise<boolean>;
 updateProfile(id: number, username: string, email: string, fullName?: string | null, avatar?: string | null): Promise<boolean>;
  deactivate(id: number): Promise<boolean>;
  changeRole(id: number, role: string): Promise<boolean>;
}