import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../constants/api-endpoints';
import {
  CreatedResource,
  CreateCustomerRequest,
  Customer,
  UpdateCustomerRequest
} from '../models/loyalty.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly api = inject(ApiService);

  searchCustomers(
    searchTerm: string,
    pageNumber: number,
    pageSize: number
  ): Observable<Customer[]> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    const term = searchTerm.trim();

    if (term) {
      params = params.set('searchTerm', term);
    }

    return this.api.get<Customer[]>(API_ENDPOINTS.CUSTOMERS.GET_ALL, params);
  }

  getCustomer(id: number): Observable<Customer> {
    return this.api.get<Customer>(API_ENDPOINTS.CUSTOMERS.GET_BY_ID(id));
  }

  createCustomer(customer: CreateCustomerRequest): Observable<CreatedResource> {
    return this.api.post<CreatedResource>(API_ENDPOINTS.CUSTOMERS.CREATE, customer);
  }

  updateCustomer(customer: UpdateCustomerRequest): Observable<void> {
    return this.api.put<void>(
      API_ENDPOINTS.CUSTOMERS.UPDATE(customer.id),
      customer
    );
  }
}
