import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable, map } from 'rxjs';
import { API_ENDPOINTS } from '../constants/api-endpoints';
import { User } from '../models/profile.model';

@Injectable({ providedIn: 'root'})
export class UserService {

  constructor(private apiService: ApiService) {}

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

  // Get user by ID
  getUserById(id: number): Observable<User> {
    return this.apiService.get<User>(
      API_ENDPOINTS.USERS.GET_BY_ID(id)
    );
  }

  // Create user
  createUser(user: User): Observable<User> {
    return this.apiService.post<User>(
      API_ENDPOINTS.USERS.CREATE,
      user
    );
  }

  // Update user
  updateUser(id: number, user: User): Observable<User> {
    return this.apiService.put<User>(
      API_ENDPOINTS.USERS.UPDATE(id),
      user
    );
  }

  // Delete user
  deleteUser(id: number): Observable<void> {
    return this.apiService.delete<void>(
      API_ENDPOINTS.USERS.DELETE(id)
    );
  }
}
