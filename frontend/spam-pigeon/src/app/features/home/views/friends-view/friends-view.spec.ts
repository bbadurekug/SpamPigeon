import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FriendsView } from './friends-view';

describe('FriendsView', () => {
  let component: FriendsView;
  let fixture: ComponentFixture<FriendsView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FriendsView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FriendsView);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
