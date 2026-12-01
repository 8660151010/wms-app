export interface User {
  id: number;
  username: string;
  passwordHash: string;
  role: string;
  isActive: boolean;
}