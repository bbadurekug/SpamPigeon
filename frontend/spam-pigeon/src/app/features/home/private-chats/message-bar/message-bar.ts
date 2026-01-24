import { Component, inject } from '@angular/core';
import { PrivateChatService } from '../../../../core/services/private-chat-service';
import { HomeOverview } from '../../../../core/services/home-overview';

@Component({
  selector: 'app-message-bar',
  imports: [],
  templateUrl: './message-bar.html',
  styleUrl: './message-bar.scss'
})
export class MessageBar {

  private privateChatService = inject(PrivateChatService);
  private homeOverviewService = inject(HomeOverview);

  switchToPrivateChat(chatId: number, user1Id: number, user2Id: number) : void {
    this.privateChatService.chatId.set(chatId);
    //kolejnosc user'ow jest obojetna - komponent sam wybiera, ktory user jest local user'em
    this.privateChatService.user1Id.set(user1Id);
    this.privateChatService.user2Id.set(user2Id);

    this.homeOverviewService.activeOverviewScreen.set("private-chat");
  }

}
