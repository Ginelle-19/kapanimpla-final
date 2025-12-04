import { Injectable,Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // private apiUrl = 'https://kapanimpla.shop/auth';

  // constructor(private http: HttpClient, private router: Router) {}

  // // Login request
  // login(username: string, password: string) {
  //   return this.http.post(`${this.apiUrl}/login`, { username, password });
  // }

  // // 🔥 Signup request
  // signup(signupData: any) {
  //   return this.http.post(`${this.apiUrl}/signup`, signupData);
  // }

  // // Save token + role + user in localStorage
  // saveSession(token: string, role: string, username: string, user: any): void {
  //   localStorage.setItem('token', token);
  //   localStorage.setItem('role', role);
  //   localStorage.setItem('username', username);
  //   localStorage.setItem('user', JSON.stringify(user));
  // }

  // getToken(): string | null {
  //   return localStorage.getItem('token');
  // }

  // getRole(): string | null {
  //   if (typeof window !== 'undefined') {
  //     return localStorage.getItem('role');
  //   }
  //   return null;
  // }

  // getCurrentUser(): any {
  //   const userString = localStorage.getItem('user');
  //   return userString ? JSON.parse(userString) : null;
  // }

  // getUserId(): number | null {
  //   const user = this.getCurrentUser();
  //   return user ? Number(user.user_id) : null;
  // }

  // isSuperAdmin(): boolean {
  //   const role = this.getRole();
  //   return role === 'Super Admin' || role === '0';
  // }

  // isAdmin(): boolean {
  //   const role = this.getRole();
  //   return role === 'Admin' || role === '1';
  // }

  // isUser(): boolean {
  //   const role = this.getRole();
  //   return role === 'User' || role === '2';
  // }

  // getUsername(): string | null {
  //   return localStorage.getItem('username');
  // }

  // isLoggedIn(): boolean {
  //   return !!this.getToken();
  // }

  // logout(): void {
  //   localStorage.removeItem('token');
  //   localStorage.removeItem('role');
  //   localStorage.removeItem('username');
  //   localStorage.removeItem('user');
  //   this.router.navigate(['/']); // back to login
  // }
   private apiUrl = 'https://kapanimpla.shop/api/auth';
//  private apiUrl = 'http://localhost:3000/api/auth';

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Login request
  login(username: string, password: string) {
    return this.http.post(`${this.apiUrl}/login`, { username, password });
  }

  signup(signupData: any) {
    return this.http.post(`${this.apiUrl}/signup`, signupData);
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  saveSession(token: string, role: string, username: string, user: any): void {
    if (this.isBrowser()) {
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('username', username);
      localStorage.setItem('user', JSON.stringify(user));
    }
  }

  getToken(): string | null {
    return this.isBrowser() ? localStorage.getItem('token') : null;
  }

  getRole(): string | null {
    return this.isBrowser() ? localStorage.getItem('role') : null;
  }

  getCurrentUser(): any {
    if (!this.isBrowser()) return null;
    const userString = localStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  }

  getUserId(): number | null {
    const user = this.getCurrentUser();
    return user ? Number(user.user_id) : null;
  }

  isSuperAdmin(): boolean {
    const role = this.getRole();
    return role === 'Admin' || role === '0';
  }

  isAdmin(): boolean {
    const role = this.getRole();
    return role === 'Staff' || role === '1';
  }

  isUser(): boolean {
    const role = this.getRole();
    return role === 'User' || role === '2';
  }

  getUsername(): string | null {
    return this.isBrowser() ? localStorage.getItem('username') : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    if (this.isBrowser()) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('username');
      localStorage.removeItem('user');
    }
    this.router.navigate(['/']);
  }
}
