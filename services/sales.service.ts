import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SalesService {
  private apiUrl = 'https://kapanimpla.shop/api/sales'; // Root API URL
  //  private apiUrl = 'http://localhost:3000/api/sales'; // Root API URL

  constructor(private http: HttpClient) {}

  getSalesAnalytics(filter: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/analytics?filter=${filter}`);
  }
}
