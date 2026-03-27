import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InitialMessageNestTextChat } from './initial-message-nest-text-chat';

describe('InitialMessageNestTextChat', () => {
  let component: InitialMessageNestTextChat;
  let fixture: ComponentFixture<InitialMessageNestTextChat>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InitialMessageNestTextChat]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InitialMessageNestTextChat);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
