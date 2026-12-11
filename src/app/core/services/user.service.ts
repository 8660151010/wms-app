import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { API_ENDPOINTS } from '../constants/api-endpoints';
import {
  CreateUserRequest,
  PagedResponse,
  UpdateUserRequest,
  User
} from '../models/profile.model';

@Injectable({ providedIn: 'root' })
export class UserService {

  constructor(private apiService: ApiService) { }

  // Get all users
  getUsers(): Observable<User[]> {
    return this.apiService
      .get<User[] | { data: User[] }>(API_ENDPOINTS.USERS.GET_ALL)
      .pipe(map(response => {
        if (Array.isArray(response)) {
          return response;
        }

        if (Array.isArray(response.data)) {
          return response.data;
        }

        throw new Error('The users API returned an invalid response.');
      }));
  }
  // Search users by term
  getSearchUsers(searchTerm: string, pageNumber: number, pageSize: number): Observable<PagedResponse<User>> {
    let params = new HttpParams().set('pageNumber', pageNumber).set('pageSize', pageSize);
    const term = searchTerm.trim();

    if (term) {
      params = params.set('searchTerm', term);
    }

    return this.apiService
      .get<PagedResponse<User> | User[] | { data: User[] }>(
        API_ENDPOINTS.USERS.SEARCH,
        params
      )
      .pipe(map(response => {
        if (Array.isArray(response)) {
          return this.toPagedResponse(response, pageNumber, pageSize);
        }

        if ('items' in response && Array.isArray(response.items)) {
          return response;
        }

        if ('data' in response && Array.isArray(response.data)) {
          return this.toPagedResponse(response.data, pageNumber, pageSize);
        }

        throw new Error('The users API returned an invalid paginated response.');
      }));
  }

  private toPagedResponse(items: User[], pageNumber: number, pageSize: number): PagedResponse<User> {
    const totalPages = Math.ceil(items.length / pageSize);

    return {
      items,
      pageNumber,
      pageSize,
      totalRecords: items.length,
      totalPages,
      hasPreviousPage: pageNumber > 1,
      hasNextPage: items.length === pageSize
    };
  }

  // Get user by ID
  getUserById(id: number): Observable<User> {
    return this.apiService.get<User>(API_ENDPOINTS.USERS.GET_BY_ID(id) );
  }

  // Create user
  createUser(user: CreateUserRequest | FormData): Observable<User> {
    return this.apiService.post<User>(API_ENDPOINTS.USERS.CREATE, user );
  }

  // Update user
  updateUser(id: number, user: UpdateUserRequest | FormData): Observable<User> {
    return this.apiService.put<User>(API_ENDPOINTS.USERS.UPDATE(id), user);
  }

  // Delete user
  deleteUser(id: number): Observable<void> {
    return this.apiService.delete<void>(API_ENDPOINTS.USERS.DELETE(id) );
  }
}
