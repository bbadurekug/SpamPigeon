import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteNestDialog } from './invite-nest-dialog';

describe('InviteNestDialog', () => {
  let component: InviteNestDialog;
  let fixture: ComponentFixture<InviteNestDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InviteNestDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InviteNestDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
