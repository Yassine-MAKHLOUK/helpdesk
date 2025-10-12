import { Directive, HostBinding, HostListener, Input } from '@angular/core';

@Directive({
  selector: '[appAccordionToggle]',
  standalone: true,
})
export class AccordionToggleDirective {
  @Input() panelId = '';
  @HostBinding('attr.aria-expanded') expanded = false;

  @HostListener('click') toggle() {
    this.expanded = !this.expanded;
    const panel = document.getElementById(this.panelId);
    if (!panel) return;
    panel.style.height = this.expanded ? `${panel.scrollHeight}px` : '0';
  }
}