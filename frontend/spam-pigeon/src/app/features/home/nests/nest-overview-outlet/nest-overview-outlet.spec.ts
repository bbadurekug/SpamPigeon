import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NestOverviewOutlet } from './nest-overview-outlet';

describe('NestOverviewOutlet', () => {
  let component: NestOverviewOutlet;
  let fixture: ComponentFixture<NestOverviewOutlet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NestOverviewOutlet]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NestOverviewOutlet);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
