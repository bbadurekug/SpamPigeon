import { Component, inject } from '@angular/core';
import { FriendshipsService } from '../../../../core/services/friendships';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'

@Component({
  selector: 'app-friends-view',
  imports: [MatProgressSpinnerModule],
  templateUrl: './friends-view.html',
  styleUrl: './friends-view.scss',
})
export class FriendsView {
  private friendshipService = inject(FriendshipsService);
  protected friendshipsResource = this.friendshipService.friendshipsResource;

  ngOnInit(): void {
    this.friendshipsResource.reload();
  }
}
