import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageDeletionConfirmationDialog } from './message-deletion-confirmation-dialog';

describe('MessageDeletionConfirmationDialog', () => {
  let component: MessageDeletionConfirmationDialog;
  let fixture: ComponentFixture<MessageDeletionConfirmationDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MessageDeletionConfirmationDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MessageDeletionConfirmationDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
