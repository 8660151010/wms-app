import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HomePageContent } from './home-page.model';

@Injectable({
  providedIn: 'root'
})
export class HomeService {
  private readonly http = inject(HttpClient);

  getContent(): Observable<HomePageContent> {
    return this.http.get<HomePageContent>('/data/home-page.json');
  }
}
