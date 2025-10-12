import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { ChevronDown, ChevronUp, LucideAngularModule } from 'lucide-angular';
import { AccordionToggleDirective } from '../../accordion-toggle';
import { FaqService } from '../../core/services/faq-service';
import { Subscription } from 'rxjs/internal/Subscription';
import { Observable, Subject, takeUntil } from 'rxjs';
import { FaqModel } from '../../shared/models/faq-model.model';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-faq-component',
  imports: [CommonModule, AccordionToggleDirective, LucideAngularModule, MatIconModule],
  templateUrl: './faq-component.html',
  styleUrl: './faq-component.css'
})


export class FaqComponent  implements OnInit, OnDestroy {
  private subscriptions = new Subscription();
  private isBrowser: boolean;
  private destroy$ = new Subject<void>();

  userRole: string | null = null;

  // local aliases for the template
  faqs$!: Observable<FaqModel[]>;
  loading$!: Observable<boolean>;
  hasMore$!: Observable<boolean>;

  constructor(
    private faqService: FaqService,
    private authService: AuthService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }
  ngOnInit(): void {
        // 2. assign after injection is complete
    this.faqs$   = this.faqService.faqs$;
    this.loading$ = this.faqService.loading$;
    this.hasMore$ = this.faqService.hasMore$;
    this.authService.getUserRole().subscribe(role => {
      this.userRole = role;

    });
    // first page
    this.faqService.loadfaqs(1, 6)
      .pipe(takeUntil(this.destroy$))
      .subscribe();

    // infinite scroll
    this.setupInfiniteScroll();
  }

  private setupInfiniteScroll(): void {
    const options = { rootMargin: '100px' };
    const observer = new IntersectionObserver((entries) => {
      const [entry] = entries;
      if (entry?.isIntersecting) {
        this.faqService.loadMoreFaqs()
          .pipe(takeUntil(this.destroy$))
          .subscribe();
      }
    }, options);

    // observe sentinel element once view is ready
    setTimeout(() => {
      const sentinel = document.querySelector('#scroll-sentinel');
      if (sentinel) observer.observe(sentinel);
    });

    // clean-up
    this.destroy$.subscribe(() => observer.disconnect());
  }

  editFaq(faqId: number): void {}
  deleteFaq(faqId: number): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}