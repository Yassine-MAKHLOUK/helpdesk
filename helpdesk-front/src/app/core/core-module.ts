import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptorInterceptor } from './interceptors/auth-interceptor-interceptor';



@NgModule({
  declarations: [],
  providers: [
    provideHttpClient(withInterceptors([authInterceptorInterceptor]))
  ],
  imports: [
    CommonModule
  ]
})
export class CoreModule { }
