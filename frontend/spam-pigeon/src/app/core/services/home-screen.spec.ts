import { TestBed } from '@angular/core/testing';

import { HomeScreen } from './home-screen';

describe('HomeScreen', () => {
  let service: HomeScreen;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(HomeScreen);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
