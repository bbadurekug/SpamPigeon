import { TestBed } from '@angular/core/testing';

import { NestTextChatMessageEvents } from './nest-text-chat-message-events';

describe('NestTextChatMessageEvents', () => {
  let service: NestTextChatMessageEvents;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NestTextChatMessageEvents);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
