import { TestBed } from '@angular/core/testing';

import { NestMembersService } from './nest-members-service';

describe('NestMembersService', () => {
  let service: NestMembersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NestMembersService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
