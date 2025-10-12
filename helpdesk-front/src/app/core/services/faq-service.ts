import { BehaviorSubject, catchError, EMPTY, finalize, map, Observable, tap, throwError } from 'rxjs';
import { FaqModel } from '../../shared/models/faq-model.model';
import { environment } from '../../../environments/environment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { AuthService } from './auth.service';
import { isPlatformBrowser } from '@angular/common';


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
export class FaqService {
  private apiUrl = `${environment.apiUrl}/faqs`;
  private isBrowser: boolean;

  // State management for infinite scroll
  private faqsSubject = new BehaviorSubject<FaqModel[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private hasMoreSubject = new BehaviorSubject<boolean>(true);
  private currentPageSubject = new BehaviorSubject<number>(1);

  // Public observables
  public faqs$ = this.faqsSubject.asObservable();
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
   * Load initial FAQs (resets the list)
   */
  loadfaqs(page: number = 1, perPage: number = 6): Observable<PaginatedResponse<FaqModel>> {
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

    return this.http.get<PaginatedResponse<FaqModel>>(this.apiUrl, { params, headers }).pipe(
      tap(response => {
        // For initial load, replace the Faqs
        this.faqsSubject.next(response.data);
        this.hasMoreSubject.next(page < response.meta.last_page);
        this.loadingSubject.next(false);
      }),
      catchError(error => {
        this.loadingSubject.next(false);
        console.error('Error loading Faqs:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Load more Faqs for infinite scroll
   */
loadMoreFaqs(): Observable<PaginatedResponse<FaqModel>> {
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

  return this.http.get<PaginatedResponse<FaqModel>>(this.apiUrl, { params, headers })
    .pipe(
      tap(res => {
        /*  only if the server really returned data  */
        if (res.data.length) {
          this.faqsSubject.next([...this.faqsSubject.value, ...res.data]);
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
   * Get current Faqs (for component access)
   */
  getCurrentFaqs(): FaqModel[] {
    return this.faqsSubject.value;
  }
  
}
