import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNestDialog } from './add-nest-dialog';

describe('AddNestDialog', () => {
  let component: AddNestDialog;
  let fixture: ComponentFixture<AddNestDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddNestDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNestDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
