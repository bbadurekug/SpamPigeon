import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatTopBar } from './chat-top-bar';

describe('ChatTopBar', () => {
  let component: ChatTopBar;
  let fixture: ComponentFixture<ChatTopBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatTopBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatTopBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
