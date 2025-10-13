import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';

import { User } from '../../../shared/models/user.model';
import { AdminService } from '../../../core/services/admin.service';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog-component/confirm-dialog-component';
import { UserFormDialogComponent } from '../user-form-dialog-component/user-form-dialog-component';


@Component({
  selector: 'app-users-management-component',
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatProgressBarModule,
    MatTooltipModule,
    ScrollingModule
  ],
  templateUrl: './users-management-component.html',
  styleUrl: './users-management-component.css'
})
export class UsersManagementComponent implements OnInit, OnDestroy {
  users$     : Observable<User[]> ;
  // loading$   : Observable<boolean>;
  // hasMore$   : Observable<boolean>;

  private destroy$ = new Subject<void>();

  constructor(private admin: AdminService, private dialog: MatDialog) {
    this.users$ = this.admin.users$;
    // this.loading$ = this.admin.usersLoading$;
    // this.hasMore$ = this.admin.usersHasMore$;

  }

  ngOnInit(): void {
    this.admin.loadUsers(1).pipe(takeUntil(this.destroy$)).subscribe();
  }

  onScroll(): void {
    this.admin.loadMoreUsers().pipe(takeUntil(this.destroy$)).subscribe();
  }

  /* ----------  CRUD  ---------- */
  add(): void {
    this.dialog.open(UserFormDialogComponent, { width: '420px' })
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(res => res && this.admin.loadUsers(1).subscribe());
  }

  edit(user: User): void {
    this.dialog.open(UserFormDialogComponent, { width: '420px', data: user })
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(res => res && this.admin.loadUsers(1).subscribe());
  }

  remove(user: User): void {
    this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete user', message: `Delete “${user.name}” permanently?` }
    })
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(yes => {
        if (!yes) return;
        this.admin.deleteUser(user.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe(() => this.admin.loadUsers(1).subscribe());
      });
  }
  trackById(_: number, user: User): number {
    return user.id;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}