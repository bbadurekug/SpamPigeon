import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeScreenOutlet } from './home-screen-outlet';

describe('HomeScreenOutlet', () => {
  let component: HomeScreenOutlet;
  let fixture: ComponentFixture<HomeScreenOutlet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeScreenOutlet]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeScreenOutlet);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
