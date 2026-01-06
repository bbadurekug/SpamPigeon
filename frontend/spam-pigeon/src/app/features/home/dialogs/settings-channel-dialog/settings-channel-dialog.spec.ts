import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettingsChannelDialog } from './settings-channel-dialog';

describe('SettingsChannelDialog', () => {
  let component: SettingsChannelDialog;
  let fixture: ComponentFixture<SettingsChannelDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsChannelDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettingsChannelDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
