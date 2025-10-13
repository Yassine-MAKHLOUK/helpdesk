import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-page-preloader',
  imports: [],
  templateUrl: './page-preloader.html',
  styleUrl: './page-preloader.css'
})
export class PagePreloader  implements OnInit, OnDestroy {
  isLoading = true;
  private routerSubscription!: Subscription;

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: any
  ) {}

  ngOnInit() {
    // Hide preloader when navigation is complete
    this.routerSubscription = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.hidePreloader();
      });

    // Initial hide with timeout to ensure smooth transition
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.hidePreloader();
      }, 2000);
    }
  }

  private hidePreloader() {
    this.isLoading = false;
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }
}