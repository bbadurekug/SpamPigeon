import { TestBed } from '@angular/core/testing';

import { FriendshipEventsService } from './friendship-events-service';

describe('FriendshipEventsService', () => {
  let service: FriendshipEventsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FriendshipEventsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
