import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Ticket } from "../../layout/ticket/ticket";
import { FaqComponent } from "../../layout/faq-component/faq-component";

@Component({
  selector: 'app-admin',
  imports: [Ticket, FaqComponent],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin {

}
