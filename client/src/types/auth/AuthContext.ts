import type { AuthUser } from "./AuthUser";

export type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  avatarUrl: string | null;
  login: (token: string) => void;
  logout: () => Promise<void>;
  updateUser: (username: string) => void;
  updateAvatar: (url: string | null) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
};