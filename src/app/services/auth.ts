import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post('/api/auth/login', { email, password });
  }

  register(username: string, email: string, password: string): Observable<any> {
    return this.http.post('/api/auth/register', { username, email, password });
  }

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }
  getUsername(): string {
    const token = localStorage.getItem('token');
    if (!token) return 'Utilisateur';
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.sub.split('@')[0];
    } catch {
      return 'Utilisateur';
    }
  }
  getMe(): Observable<any> {
    return this.http.get('/api/user/me');
  }
}