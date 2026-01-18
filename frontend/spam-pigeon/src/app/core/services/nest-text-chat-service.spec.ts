import { TestBed } from '@angular/core/testing';

import { NestTextChatService } from './nest-text-chat-service';

describe('NestTextChatService', () => {
  let service: NestTextChatService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NestTextChatService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
