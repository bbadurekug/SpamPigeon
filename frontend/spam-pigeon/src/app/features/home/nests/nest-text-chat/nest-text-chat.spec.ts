import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NestTextChat } from './nest-text-chat';

describe('NestTextChat', () => {
  let component: NestTextChat;
  let fixture: ComponentFixture<NestTextChat>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NestTextChat]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NestTextChat);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
