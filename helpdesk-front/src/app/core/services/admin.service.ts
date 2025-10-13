import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, catchError, EMPTY, finalize, map, Observable, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { TicketModel } from '../../shared/models/ticket.model';
import { AuthService } from './auth.service';
import { User } from '../../shared/models/user.model';


interface PaginatedResponse<T> {
  data: T[];
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number;
    last_page: number;
    links: any[];
    path: string;
    per_page: number;
    to: number;
    total: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private USERS_API_URL = `${environment.apiUrl}/admin/users`;
  private TICKETS_API_URL = `${environment.apiUrl}/admin/tickets`;
    private isBrowser: boolean;

  
    // State management for infinite scroll
    private ticketsSubject = new BehaviorSubject<TicketModel[]>([]);
    private loadingSubject = new BehaviorSubject<boolean>(false);
    private hasMoreSubject = new BehaviorSubject<boolean>(true);
    private currentPageSubject = new BehaviorSubject<number>(1);
  
    // Public observables
    public tickets$ = this.ticketsSubject.asObservable();
    public loading$ = this.loadingSubject.asObservable();
    public hasMore$ = this.hasMoreSubject.asObservable();
  
    constructor(
      private http: HttpClient,
      private authService: AuthService,
      @Inject(PLATFORM_ID) private platformId: Object
    ) {
      this.isBrowser = isPlatformBrowser(this.platformId);
    }
  
    /**
     * Load initial tickets (resets the list)
     */
    loadTickets(page: number = 1, perPage: number = 6): Observable<PaginatedResponse<TicketModel>> {
      this.loadingSubject.next(true);
      this.currentPageSubject.next(page);
  
      let params = new HttpParams()
        .set('page', page.toString())
        .set('per_page', perPage.toString());
  
      const headers = new HttpHeaders({
        'Authorization': `Bearer ${this.authService.getToken()}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      });
  
      return this.http.get<PaginatedResponse<TicketModel>>(this.TICKETS_API_URL, { params, headers }).pipe(
        tap(response => {
          // For initial load, replace the tickets
          this.ticketsSubject.next(response.data);
          this.hasMoreSubject.next(page < response.meta.last_page);
          this.loadingSubject.next(false);
        }),
        catchError(error => {
          this.loadingSubject.next(false);
          console.error('Error loading tickets:', error);
          return throwError(() => error);
        })
      );
    }
  
    /**
     * Load more tickets for infinite scroll
     */
  loadMoreTickets(): Observable<PaginatedResponse<TicketModel>> {
    /*  already loading OR the server told us we reached the last page  */
    if (this.loadingSubject.value || !this.hasMoreSubject.value) {
      return EMPTY;                       // ← just complete, no error
    }
  
    this.loadingSubject.next(true);
    const nextPage = this.currentPageSubject.value + 1;   // compute here
    const perPage = 6;
  
    const params = new HttpParams()
      .set('page', nextPage.toString())
      .set('per_page', perPage.toString());
  
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`
    });
  
    return this.http.get<PaginatedResponse<TicketModel>>(this.TICKETS_API_URL, { params, headers })
      .pipe(
        tap(res => {
          /*  only if the server really returned data  */
          if (res.data.length) {
            this.ticketsSubject.next([...this.ticketsSubject.value, ...res.data]);
          }
  
          /*  update state only once, after we know the answer  */
          this.currentPageSubject.next(nextPage);
          this.hasMoreSubject.next(res.meta.current_page < res.meta.last_page);
          this.loadingSubject.next(false);
        }),
        catchError(err => {
          this.loadingSubject.next(false);
          return throwError(() => err);
        }),
        finalize(() => this.loadingSubject.next(false))
      );
  }
  
    /**
     * Get current tickets (for component access)
     */
    getCurrentTickets(): TicketModel[] {
      return this.ticketsSubject.value;
    }

  // Update ticket
  updateTicket(ticketId: number, updates: Partial<TicketModel>): Observable<TicketModel> {
    const headers = new HttpHeaders({
        'Authorization': `Bearer ${this.authService.getToken()}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      });
    return this.http.patch<TicketModel>(`${this.TICKETS_API_URL}/${ticketId}`, updates, { headers }).pipe(
      tap(updatedTicket => {
        // Update the local state with the modified ticket
        const currentTickets = this.ticketsSubject.value;
        const updatedTickets = currentTickets.map(ticket => 
          ticket.id === ticketId ? { ...ticket, ...updatedTicket } : ticket
        );
        this.ticketsSubject.next(updatedTickets);
      })
    );
  }
  // Delete ticket
  deleteTicket(id: number): Observable<void> {
      const headers = new HttpHeaders({
        'Authorization': `Bearer ${this.authService.getToken()}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      });
    return this.http.delete<void>(`${this.TICKETS_API_URL}/${id}`, { headers }).pipe(
      catchError(err => {
        console.error('Error deleting ticket:', err);
        return throwError(() => err);
      })
    );
  }


  // ===========Users management  =========== //
  /* --------------  state  -------------- */
private usersSubject   = new BehaviorSubject<User[]>([]);
private usersLoading   = new BehaviorSubject<boolean>(false);
private usersHasMore   = new BehaviorSubject<boolean>(true);
private usersPage      = new BehaviorSubject<number>(1);

public users$   = this.usersSubject.asObservable();
public uLoading$= this.usersLoading.asObservable();
public uHasMore$= this.usersHasMore.asObservable();
/* ------------------------------------- */

/* same pattern as tickets – SSR safe */
loadUsers(page = 1, perPage = 20): Observable<PaginatedResponse<User>> {
  this.usersLoading.next(true);
  this.usersPage.next(page);

  const params = new HttpParams()
    .set('page', page)
    .set('per_page', perPage);

  const headers = new HttpHeaders({
    Authorization: `Bearer ${this.authService.getToken()}`
  });

  return this.http.get<PaginatedResponse<User>>(this.USERS_API_URL, { params, headers })
    .pipe(
      tap(res => {
        this.usersSubject.next(res.data);
        this.usersHasMore.next(res.meta.current_page < res.meta.last_page);
        this.usersLoading.next(false);
      }),
      catchError(err => { this.usersLoading.next(false); return throwError(() => err); })
    );
}

loadMoreUsers(): Observable<PaginatedResponse<User>> {
  if (this.usersLoading.value || !this.usersHasMore.value) return EMPTY;

  this.usersLoading.next(true);
  const next = this.usersPage.value + 1;

  const params = new HttpParams()
    .set('page', next)
    .set('per_page', '20');

  const headers = new HttpHeaders({ Authorization: `Bearer ${this.authService.getToken()}` });

  return this.http.get<PaginatedResponse<User>>(this.USERS_API_URL, { params, headers })
    .pipe(
      tap(res => {
        if (res.data.length) {
          this.usersSubject.next([...this.usersSubject.value, ...res.data]);
        }
        this.usersPage.next(next);
        this.usersHasMore.next(res.meta.current_page < res.meta.last_page);
        this.usersLoading.next(false);
      }),
      finalize(() => this.usersLoading.next(false))
    );
}

/* CRUD helpers */
createUser(payload: Partial<User>): Observable<User> {
  return this.http.post<User>(this.USERS_API_URL, payload, {
    headers: new HttpHeaders({ Authorization: `Bearer ${this.authService.getToken()}` })
  });
}

updateUser(id: number, payload: Partial<User>): Observable<User> {
  return this.http.patch<User>(`${this.USERS_API_URL}/${id}`, payload, {
    headers: new HttpHeaders({ Authorization: `Bearer ${this.authService.getToken()}` })
  });
}

deleteUser(id: number): Observable<void> {
  return this.http.delete<void>(`${this.USERS_API_URL}/${id}`, {
    headers: new HttpHeaders({ Authorization: `Bearer ${this.authService.getToken()}` })
  });
}
  
}
