import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatterInfo } from './chatter-info';

describe('ChatterInfo', () => {
  let component: ChatterInfo;
  let fixture: ComponentFixture<ChatterInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatterInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChatterInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
