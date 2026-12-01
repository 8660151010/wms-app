
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginRequestByUsername {
  username: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: LoginResponseData;
  traceId: string;
  errors: string[] | null;
}

export interface LoginResponseData {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  refreshToken: string;
}