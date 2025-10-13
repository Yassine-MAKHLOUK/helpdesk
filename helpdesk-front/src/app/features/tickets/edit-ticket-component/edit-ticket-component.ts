import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { TicketModel } from '../../../shared/models/ticket.model';
import { TicketsService } from '../../../core/services/tickets.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService } from '../../../core/services/admin.service';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

export interface TicketModalData {
  ticket: TicketModel;
  isEdit: boolean;
}

@Component({
  selector: 'app-edit-ticket-component',
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './edit-ticket-component.html',
  styleUrl: './edit-ticket-component.css'
})
export class EditTicketComponent implements OnInit {
  formData: Partial<TicketModel> = {};
  loading = false;

  constructor(
    private router: Router,
    public dialogRef: MatDialogRef<EditTicketComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TicketModalData,
    private ticketService: TicketsService,
    private adminService: AdminService,
  ) {}

  ngOnInit(): void {
    // Initialize form data with current ticket data
    this.formData = { ...this.data.ticket };
  }

  onSave(): void {
    this.loading = true;
    
    this.adminService.updateTicket(this.data.ticket.id, this.formData).subscribe({
      next: (updatedTicket) => {
        this.loading = false;
        this.dialogRef.close(updatedTicket);
        this.router.navigate([`/`]);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error updating ticket:', error);
        // You can add error handling here (show snackbar, etc.)
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}