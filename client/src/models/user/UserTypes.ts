export type UserDto = {
  id: number;
  username: string;
  email: string;
  role: string;
  isActive: number;
  fullName: string | null;
  avatar: string | null;
};