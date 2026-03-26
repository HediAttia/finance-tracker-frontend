import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>('/api/transactions');
  }

  create(transaction: any): Observable<any> {
    return this.http.post('/api/transactions', transaction);
  }

  update(id: number, transaction: any): Observable<any> {
    return this.http.put(`/api/transactions/${id}`, transaction);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`/api/transactions/${id}`);
  }
}