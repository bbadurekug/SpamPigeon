import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttachmentDeletionConfirmation } from './attachment-deletion-confirmation';

describe('AttachmentDeletionConfirmation', () => {
  let component: AttachmentDeletionConfirmation;
  let fixture: ComponentFixture<AttachmentDeletionConfirmation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttachmentDeletionConfirmation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttachmentDeletionConfirmation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
