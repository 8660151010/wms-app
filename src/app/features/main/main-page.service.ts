import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MainPageContent } from './main-page.model';

@Injectable({
  providedIn: 'root'
})
export class MainPageService {
  private readonly http = inject(HttpClient);
  private readonly contentUrl = '/data/main-page.json';

  getContent(): Observable<MainPageContent> {
    return this.http.get<MainPageContent>(this.contentUrl);
  }
}
