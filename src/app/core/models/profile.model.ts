
export interface User {
  id: number;
  username: string;
  email: string;
  mobile: string;
  role: string;
  profileImage?: string | null;
  isActive: boolean;
  organizationId: number;
  organizationName: string;
  createdDate: string;
  updatedDate: string | null;
  createdBy: string | null;
}


export interface CreateUserRequest {
  username: string;
  password: string;
  role: string;
  isActive: boolean;
  email: string;
  mobile: string;
  organizationId: number;
}

export interface UpdateUserRequest {
  username: string;
  password?: string;
  role: string;
  isActive: boolean;
  email: string;
  mobile: string;
  organizationId: number;
}

export interface PagedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

