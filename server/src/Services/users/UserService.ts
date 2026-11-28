import { IUserService } from "../../Domain/services/users/IUserService";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { UserDto } from "../../Domain/DTOs/users/UserDto";
import { User } from "../../Domain/models/User";

export class UserService implements IUserService {
  public constructor(private readonly userRepo: IUserRepository) { }

  private toDto(user: User): UserDto {
    return new UserDto(user.id, user.username, user.email, user.role, user.isActive, user.fullName ?? null, user.avatar ?? null);
  }

  async getAll(): Promise<UserDto[]> {
    const users = await this.userRepo.findAll();
    return users.map((u: User) => this.toDto(u));
  }

  async getById(id: number): Promise<UserDto | null> {
    const user = await this.userRepo.findById(id);
    return user ? this.toDto(user) : null;
  }

  async deactivate(id: number): Promise<boolean> {
    return this.userRepo.deactivate(id);
  }

  async searchByUsername(query: string): Promise<UserDto[]> {
    const users = await this.userRepo.searchByUsername(query);
    return users.map((u: User) => this.toDto(u));
  }
  async changeRole(id: number, role: string): Promise<boolean> {
    return this.userRepo.changeRole(id, role);
  }
  async update(id: number, username: string, email: string, fullName?: string | null, avatar?: string | null): Promise<boolean> {
    return this.userRepo.updateProfile(id, username, email, fullName, avatar);
  }
}