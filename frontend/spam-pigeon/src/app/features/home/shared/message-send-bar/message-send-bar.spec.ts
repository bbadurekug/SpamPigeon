import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageSendBar } from './message-send-bar';

describe('MessageSendBar', () => {
  let component: MessageSendBar;
  let fixture: ComponentFixture<MessageSendBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MessageSendBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MessageSendBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
