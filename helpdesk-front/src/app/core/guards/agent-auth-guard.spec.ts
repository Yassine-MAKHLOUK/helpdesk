import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { agentAuthGuard } from './agent-auth-guard';

describe('agentAuthGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => agentAuthGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
