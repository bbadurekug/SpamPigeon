import { TestBed } from '@angular/core/testing';

import { Channels } from './channels';

describe('Channels', () => {
  let service: Channels;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Channels);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
