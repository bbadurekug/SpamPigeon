import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NestOutlet } from './nest-outlet';

describe('NestOutlet', () => {
  let component: NestOutlet;
  let fixture: ComponentFixture<NestOutlet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NestOutlet]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NestOutlet);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
