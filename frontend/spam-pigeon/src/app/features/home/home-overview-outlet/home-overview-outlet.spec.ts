import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeOverviewOutlet } from './home-overview-outlet';

describe('HomeOverviewOutlet', () => {
  let component: HomeOverviewOutlet;
  let fixture: ComponentFixture<HomeOverviewOutlet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeOverviewOutlet]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeOverviewOutlet);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
