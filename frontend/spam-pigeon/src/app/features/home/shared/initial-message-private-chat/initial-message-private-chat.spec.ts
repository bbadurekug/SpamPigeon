import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InitialMessagePrivateChat } from './initial-message-private-chat';

describe('InitialMessagePrivateChat', () => {
  let component: InitialMessagePrivateChat;
  let fixture: ComponentFixture<InitialMessagePrivateChat>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InitialMessagePrivateChat]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InitialMessagePrivateChat);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
