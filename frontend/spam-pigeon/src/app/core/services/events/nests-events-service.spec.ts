import { TestBed } from '@angular/core/testing';

import { NestsEventsService } from './nests-events-service';

describe('NestsEventsService', () => {
  let service: NestsEventsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NestsEventsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
