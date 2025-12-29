import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NestSideBar } from './nest-side-bar';

describe('NestSideBar', () => {
  let component: NestSideBar;
  let fixture: ComponentFixture<NestSideBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NestSideBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NestSideBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
