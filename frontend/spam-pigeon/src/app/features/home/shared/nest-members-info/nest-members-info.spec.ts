import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NestMembersInfo } from './nest-members-info';

describe('NestMembersInfo', () => {
  let component: NestMembersInfo;
  let fixture: ComponentFixture<NestMembersInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NestMembersInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NestMembersInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
