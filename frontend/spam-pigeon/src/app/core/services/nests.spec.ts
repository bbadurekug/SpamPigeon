import { TestBed } from '@angular/core/testing';

import { Nests } from './nests';

describe('Nests', () => {
  let service: Nests;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Nests);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
