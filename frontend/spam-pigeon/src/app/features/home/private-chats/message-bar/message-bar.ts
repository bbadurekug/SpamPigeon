import { Component, inject, OnInit } from '@angular/core';
import { FriendshipsService } from '../../../../core/services/friendships';
import { FriendshipEventsService } from '../../../../core/services/events/friendship-events-service';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";

@Component({
  selector: 'app-message-bar',
  imports: [Base64ImagePipe],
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
