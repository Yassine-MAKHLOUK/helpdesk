import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TicketsService } from '../../../core/services/tickets.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-new-ticket-component',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './new-ticket-component.html',
  styleUrl: './new-ticket-component.css'
})
export class NewTicketComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);

    constructor(
    private ticketService: TicketsService,
    private authService: AuthService,
  ) {
  }

  form = this.fb.group({
    title: ['', Validators.required],
    description: ['',Validators.minLength(10)],
    status: ['open'],
    priority: ['low'],
    category: [''],
    assigned_to: [0, Validators.min(1)]
  });

  submit() {
    const ticketData = this.form.value;

    this.ticketService.createTicket(ticketData).subscribe({
      next: (newTicket) => {
        console.log(newTicket);
        
        this.authService.getUserRole().subscribe(role => {
        
          this.router.navigate([`/${role}`]);
    });
      },
      error: (error) => {
        console.error('Failed to create ticket:', error);
      }
    });
  }

}
