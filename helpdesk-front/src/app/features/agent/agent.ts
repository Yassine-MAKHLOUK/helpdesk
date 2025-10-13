import { Component } from '@angular/core';
import { Ticket } from '../../layout/ticket/ticket';
import { FaqComponent } from '../../layout/faq-component/faq-component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-agent',
  imports: [Ticket, FaqComponent],
  templateUrl: './agent.html',
  styleUrl: './agent.css'
})
export class Agent {
    constructor(private authService: AuthService) { }
    ngOnInit(): void {
      // You can access user information from the AuthService here
    }

}
