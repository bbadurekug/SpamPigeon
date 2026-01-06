import { Component, inject, OnInit } from '@angular/core';
import { FriendshipEventsService } from '../../../core/services/events/friendship-events-service';
import { FriendshipsService } from '../../../core/services/friendships';

@Component({
  selector: 'app-message-bar',
  imports: [],
  templateUrl: './message-bar.html',
  styleUrl: './message-bar.scss'
})
export class MessageBar implements OnInit{

  private friendshipsService = inject(FriendshipsService);
  private friendshipsEventsService = inject(FriendshipEventsService);

  protected friendshipsResource = this.friendshipsService.friendshipsResource;
  protected selectedFriendId = this.friendshipsEventsService.selectedFriend;

  ngOnInit() : void {
    this.friendshipsResource.reload();
  }

  selectFriend(id: number) : void {
    this.friendshipsEventsService.changeSelectedFriend(id);
  }
}
