import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFriendDialog } from './add-friend-dialog';

describe('AddFriendDialog', () => {
  let component: AddFriendDialog;
  let fixture: ComponentFixture<AddFriendDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddFriendDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddFriendDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
