import { TestBed } from '@angular/core/testing';

import { NestOverview } from './nest-overview';

describe('NestOverview', () => {
  let service: NestOverview;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NestOverview);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
