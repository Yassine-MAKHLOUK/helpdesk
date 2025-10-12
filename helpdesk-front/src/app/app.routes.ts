import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { User } from './features/user/user';
import { Agent } from './features/agent/agent';
import { Register } from './features/home/register/register';
import { authGuard } from './core/guards/auth-guard';
import { Admin } from './features/admin/admin';
import { agentAuthGuard } from './core/guards/agent-auth-guard';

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
    // canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: ""
  }
];
