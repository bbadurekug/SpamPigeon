import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChannelScreen } from './channel-screen';

describe('ChannelScreen', () => {
  let component: ChannelScreen;
  let fixture: ComponentFixture<ChannelScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChannelScreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChannelScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
