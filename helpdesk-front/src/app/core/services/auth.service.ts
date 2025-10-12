import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { LoginResponse } from '../../shared/models/login-response.model';


const API_URL = environment.apiUrl;
@Injectable({
  providedIn: 'root'
})
export class AuthService {
    private isBrowser: boolean;
    constructor(private http: HttpClient, private router: Router, @Inject(PLATFORM_ID) private platformId: Object) {this.isBrowser = isPlatformBrowser(this.platformId);}

    login(credentials: { email: string; password: string }): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${API_URL}/login`, credentials);
    }
  
    register(credentials: { name: string; email: string; password: string; password_confirmation: string }): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${API_URL}/register`, credentials);
    }
    
    logout(): Observable<void> {
        // Prepare headers with Authorization Bearer token
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${this.getToken() }`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        });
        return this.http.post<void>(`${API_URL}/logout-all`, {}, { headers });
    }
    // Store the token in localStorage
    setToken(token: string): void {
        if (this.isBrowser) localStorage.setItem('token', token);
    }

    // Get the token from localStorage
    getToken(): string | null {
        return this.isBrowser ? localStorage.getItem('token') : null;
    }

    isAuthenticated(): boolean {
        if (!this.isBrowser) return false;
        return !!localStorage.getItem('token');
    }

    // Remove the token on logout
    removeToken(): void {
        if (this.isBrowser) localStorage.removeItem('token');
    }
    getUserRole(): Observable<string> {
        const token = this.getToken();
        const headers = new HttpHeaders({
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        });
        return this.http
        .get<{ role: string }>(`${API_URL}/user-role`, { headers })
        .pipe(map(response => response.role));
    }
}