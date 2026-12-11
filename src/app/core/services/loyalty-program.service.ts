import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../constants/api-endpoints';
import {
  CreatedResource,
  CreateLoyaltyProgramRequest,
  LoyaltyProgram,
  UpdateLoyaltyProgramRequest
} from '../models/loyalty.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class LoyaltyProgramService {
  private readonly api = inject(ApiService);

  getPrograms(): Observable<LoyaltyProgram[]> {
    return this.api.get<LoyaltyProgram[]>(API_ENDPOINTS.LOYALTY_PROGRAMS.GET_ALL);
  }

  getProgram(id: number): Observable<LoyaltyProgram> {
    return this.api.get<LoyaltyProgram>(
      API_ENDPOINTS.LOYALTY_PROGRAMS.GET_BY_ID(id)
    );
  }

  createProgram(
    program: CreateLoyaltyProgramRequest
  ): Observable<CreatedResource> {
    return this.api.post<CreatedResource>(
      API_ENDPOINTS.LOYALTY_PROGRAMS.CREATE,
      program
    );
  }

  updateProgram(program: UpdateLoyaltyProgramRequest): Observable<void> {
    return this.api.put<void>(
      API_ENDPOINTS.LOYALTY_PROGRAMS.UPDATE(program.id),
      program
    );
  }
}
