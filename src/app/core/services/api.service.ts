import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // GET API        
  get<T>(
    endpoint: string,
    params?: HttpParams
  ): Observable<T> {
    return this.http.get<T>(
      this.urlFor(endpoint),
      { params }
    );
  }

  // POST API
  post<T>(endpoint: string, data: unknown): Observable<T> {
    return this.http.post<T>(
      this.urlFor(endpoint),
      data
    );
  }

  // PUT API
  put<T>(endpoint: string, data: unknown): Observable<T> {
    return this.http.put<T>(
      this.urlFor(endpoint),
      data
    );
  }

  // DELETE API
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(
      this.urlFor(endpoint)
    );
  }

  private urlFor(endpoint: string): string {
    return `${this.baseUrl.replace(/\/+$/, '')}/${endpoint.replace(/^\/+/, '')}`;
  }
}
