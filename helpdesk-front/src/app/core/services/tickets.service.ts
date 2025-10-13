import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, catchError, EMPTY, finalize, map, Observable, switchMap, take, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { TicketModel } from '../../shared/models/ticket.model';
import { AuthService } from './auth.service';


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
export class TicketsService {
  private apiUrl = `${environment.apiUrl}`;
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
   private getApiUrl(): Observable<string> {
    return this.authService.getUserRole().pipe(
      map(role =>
        role === 'admin'  ? `${this.apiUrl}/admin/tickets`
        : role === 'agent'? `${this.apiUrl}/agent/tickets`
                          : `${this.apiUrl}/tickets`
      ),
      take(1)
    );
  }

  loadTickets(page = 1, perPage = 6): Observable<PaginatedResponse<TicketModel>> {
    this.loadingSubject.next(true);
    this.currentPageSubject.next(page);

    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`,
      Accept: 'application/json',
      'Content-Type': 'application/json'
    });

    /*  build the url with the role segment  */
    return this.getApiUrl().pipe(
      switchMap(url =>
        this.http.get<PaginatedResponse<TicketModel>>(url, { params, headers })
      ),
      tap(res => {
        this.ticketsSubject.next(res.data);
        this.hasMoreSubject.next(page < res.meta.last_page);
        this.loadingSubject.next(false);
      }),
      catchError(err => {
        this.loadingSubject.next(false);
        console.error('Error loading tickets:', err);
        return throwError(() => err);
      })
    );
  }

  loadMoreTickets(): Observable<PaginatedResponse<TicketModel>> {
    if (this.loadingSubject.value || !this.hasMoreSubject.value) return EMPTY;

    this.loadingSubject.next(true);
    const nextPage = this.currentPageSubject.value + 1;
    const params = new HttpParams()
      .set('page', nextPage.toString())
      .set('per_page', '6');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`
    });

    return this.getApiUrl().pipe(
      switchMap(url =>
        this.http.get<PaginatedResponse<TicketModel>>(url, { params, headers })
      ),
      tap(res => {
        if (res.data.length) {
          this.ticketsSubject.next([...this.ticketsSubject.value, ...res.data]);
        }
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
   * Create a new ticket
   */
  createTicket(ticketData: any): Observable<TicketModel> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`,
      Accept: 'application/json',
      'Content-Type': 'application/json'
    });

    return this.http.post<TicketModel>(`${this.apiUrl}/tickets`, ticketData, { headers }).pipe(
      catchError(err => {
        console.error('Error creating ticket:', err);
        return throwError(() => err);
      })
    );
  }


  /**
   * Get current tickets (for component access)
   */
  getCurrentTickets(): TicketModel[] {
    return this.ticketsSubject.value;
  }
}
