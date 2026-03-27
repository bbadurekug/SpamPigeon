import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageChatHistory } from './message-chat-history';

describe('MessageChatHistory', () => {
  let component: MessageChatHistory;
  let fixture: ComponentFixture<MessageChatHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MessageChatHistory]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MessageChatHistory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
