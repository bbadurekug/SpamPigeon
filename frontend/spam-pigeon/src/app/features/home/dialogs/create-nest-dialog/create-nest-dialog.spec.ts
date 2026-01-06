import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateNestDialog } from './create-nest-dialog';

describe('CreateNestDialog', () => {
  let component: CreateNestDialog;
  let fixture: ComponentFixture<CreateNestDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateNestDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateNestDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
