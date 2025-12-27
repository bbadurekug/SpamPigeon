import { TestBed } from '@angular/core/testing';

import { HomeOverview } from './home-overview';

describe('HomeOverview', () => {
  let service: HomeOverview;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HomeOverview);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
