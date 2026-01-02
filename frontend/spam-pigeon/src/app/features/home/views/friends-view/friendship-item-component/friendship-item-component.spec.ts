import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FriendshipItemComponent } from './friendship-item-component';

describe('FriendshipItemComponent', () => {
  let component: FriendshipItemComponent;
  let fixture: ComponentFixture<FriendshipItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FriendshipItemComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FriendshipItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
