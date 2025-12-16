import { TestBed } from '@angular/core/testing';

import { Friendships } from './friendships';

describe('Friendships', () => {
  let service: Friendships;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Friendships);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
