export interface User {
  id: number;
  username: string;
  passwordHash: string;
  email: string;
  role: string;
  isActive: boolean;
  organizationId?: number;
}

