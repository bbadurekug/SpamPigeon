import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SingleMessage } from './single-message';

describe('SingleMessage', () => {
  let component: SingleMessage;
  let fixture: ComponentFixture<SingleMessage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SingleMessage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SingleMessage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
