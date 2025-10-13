import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { User } from './features/user/user';
import { Agent } from './features/agent/agent';
import { Register } from './features/home/register/register';
import { authGuard } from './core/guards/auth-guard';
import { Admin } from './features/admin/admin';
import { agentAuthGuard } from './core/guards/agent-auth-guard';
import { adminAuthGuard } from './core/guards/admin-auth-guard';
import { NewTicketComponent } from './features/tickets/new-ticket-component/new-ticket-component';
import { UsersManagementComponent } from './features/admin/users-management-component/users-management-component';

export const routes: Routes = [
  {
    path: '',  
    component: HomeComponent
  },
  {
    path: 'register',
    component: Register
  },
  {
    path: 'user',
    component: User,
    canActivate: [authGuard]
  },
  {
    path: 'agent',
    component: Agent,
    canActivate: [agentAuthGuard]
  },
  {
    path: 'admin',
    component: Admin,
    canActivate: [adminAuthGuard]
  },
  {
    path: 'users-management',
    component: UsersManagementComponent,
    canActivate: [adminAuthGuard]
  },
  {
    path: 'add-ticket',
    component: NewTicketComponent,
    // canActivate: [authGuard, agentAuthGuard, adminAuthGuard]
  },
  {
    path: '**',
    redirectTo: ""
  }
];
