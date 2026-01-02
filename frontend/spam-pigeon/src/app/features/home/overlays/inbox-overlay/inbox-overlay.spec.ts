import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InboxOverlay } from './inbox-overlay';

describe('InboxOverlay', () => {
  let component: InboxOverlay;
  let fixture: ComponentFixture<InboxOverlay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InboxOverlay]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InboxOverlay);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
