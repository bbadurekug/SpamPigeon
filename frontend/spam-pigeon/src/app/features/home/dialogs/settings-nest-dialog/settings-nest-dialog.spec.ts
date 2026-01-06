import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsNestDialog } from './settings-nest-dialog';

describe('SettingsNestDialog', () => {
  let component: SettingsNestDialog;
  let fixture: ComponentFixture<SettingsNestDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsNestDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettingsNestDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
