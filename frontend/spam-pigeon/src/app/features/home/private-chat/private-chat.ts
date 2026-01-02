import { afterNextRender, Component, computed, effect, ElementRef, inject, input, signal, ViewChild } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";
import { PrivateChatMessage, PrivateChatService } from '../../../core/services/private-chat-service';
import { UserService } from '../../../core/services/user';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-private-chat',
  imports: [IonIcon, DatePipe],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})
export class PrivateChat {
  
  @ViewChild('messageChatHistory') private messageChatHistory! : ElementRef;

  private privateCharService = inject(PrivateChatService);
  private userService = inject(UserService);
  private authService = inject(Auth);

  constructor() {

    afterNextRender(() => {
      this.scrollToBottom();
    })
  }
  
  localUserId = this.authService.getUserId();

  //private chatId = input.required<number>;
  private chatId = 1;
  private user1Id = 1;
  private user2Id = 2;

  privateChatMessagesResource = this.privateCharService.privateChatMessagesResource(this.chatId);
  user1Resource = this.userService.userDataResource(this.user1Id);
  user2Resource = this.userService.userDataResource(this.user2Id);

  //jezeli user1 chatu jest taki sam jak lokalny, to user2 jest obcy
  chatter = computed(() => {
    if(this.localUserId == this.user1Id){
      return this.user2Id;
    } else {
      return this.user1Id;
    }
  });

  chatterResource = this.userService.userDataResource(this.chatter());

  private scrollToBottom() : void{
    const div = this.messageChatHistory.nativeElement;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

}
