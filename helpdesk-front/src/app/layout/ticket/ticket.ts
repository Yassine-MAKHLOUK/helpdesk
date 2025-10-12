import { Component, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { TicketsService } from '../../core/services/tickets.service';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TicketModel } from '../../shared/models/ticket.model';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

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

@Component({
  selector: 'app-ticket',
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatPaginatorModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './ticket.html',
  styleUrl: './ticket.css'
})
export class Ticket implements OnInit, OnDestroy {
  tickets: TicketModel[] = [];
  displayedColumns: string[] = ['id', 'title', 'description', 'status', 'priority', 'created_by', 'assigned_to', 'created_at', 'actions'];
  loading = false;
  error = '';
  hasMore = true;
  
  private subscriptions = new Subscription();
  private isBrowser: boolean;

  userRole: string | null = null;

  

  constructor(
    private ticketService: TicketsService,
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    this.subscribeToTicketState();
    this.loadInitialTickets();

    this.authService.getUserRole().subscribe(role => {
          this.userRole = role;

    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private subscribeToTicketState(): void {
    // Subscribe to tickets updates
    this.subscriptions.add(
      this.ticketService.tickets$.subscribe(tickets => {
        this.tickets = tickets;
      })
    );

    // Subscribe to loading state
    this.subscriptions.add(
      this.ticketService.loading$.subscribe(loading => {
        this.loading = loading;
      })
    );

    // Subscribe to hasMore state
    this.subscriptions.add(
      this.ticketService.hasMore$.subscribe(hasMore => {
        this.hasMore = hasMore;
      })
    );
  }
private initialLoadDone = false;
loadInitialTickets(): void {
  this.error = '';
  this.ticketService.loadTickets(1, 6).subscribe({
    next: () => {
      this.initialLoadDone = true; // ✅ mark initial load as done
    },
    error: (error) => {
      this.error = 'Failed to load tickets';
      console.error('Error loading tickets:', error);
    }
  });
}

  loadMoreTickets(): void {
    if (!this.loading && this.hasMore) {
      this.ticketService.loadMoreTickets().subscribe({
        error: (error) => {
          console.error('Error loading more tickets:', error);
        }
      });
    }
  }


@HostListener('window:scroll')
onWindowScroll(): void {
  if (!this.isBrowser || !this.initialLoadDone) return;

  const element = document.documentElement;
  const scrollPosition = element.scrollTop;
  const containerHeight = element.clientHeight;
  const scrollHeight = element.scrollHeight;

  if (scrollHeight - (scrollPosition + containerHeight) < 100) {
    this.loadMoreTickets();
  }
}

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      open: 'primary',
      in_progress: 'accent',
      resolved: 'warn',
      closed: 'default'
    };
    return colors[status] || 'default';
  }

  getPriorityColor(priority: string): string {
    const colors: { [key: string]: string } = {
      low: 'primary',
      medium: 'accent',
      high: 'warn',
      urgent: 'warn'
    };
    return colors[priority] || 'default';
  }

  trackByTicketId(index: number, ticket: TicketModel): number {
    return ticket.id;
  }
  viewTicket(ticketId: number): void {}
  editTicket(ticketId: number): void {}
  deleteTicket(ticketId: number): void {}
}
