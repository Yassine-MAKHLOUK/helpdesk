import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Ticket } from "../../layout/ticket/ticket";
import { FaqComponent } from "../../layout/faq-component/faq-component";

@Component({
  selector: 'app-user',
  imports: [Ticket, FaqComponent],
  templateUrl: './user.html',
  styleUrl: './user.css'
})
export class User {
  constructor(private authService: AuthService) { }
  ngOnInit(): void {
    // You can access user information from the AuthService here
  }

}
