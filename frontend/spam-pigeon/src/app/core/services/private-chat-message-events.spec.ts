import { TestBed } from '@angular/core/testing';

import { PrivateChatMessageEvents } from './private-chat-message-events';

describe('PrivateChatMessageService', () => {
  let service: PrivateChatMessageEvents;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PrivateChatMessageEvents);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
