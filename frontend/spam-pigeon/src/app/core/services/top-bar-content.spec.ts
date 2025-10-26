import { TestBed } from '@angular/core/testing';

import { TopBarContent } from './top-bar-content';

describe('TopBarContent', () => {
  let service: TopBarContent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TopBarContent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
