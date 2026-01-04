import { afterNextRender, afterRenderEffect, Component, computed, effect, ElementRef, inject, input, model, signal, ViewChild } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";
import { PrivateChatMessage, PrivateChatService } from '../../../core/services/private-chat-service';
import { UserService } from '../../../core/services/user';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../core/services/auth';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-private-chat',
  imports: [IonIcon, DatePipe, FormsModule],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})
export class PrivateChat {
  
  @ViewChild('messageChatHistory') private messageChatHistory! : ElementRef;

  messageContent = model('');
  messageEditContent = model('');
  editingMessageId = signal<number | null>(null);

  private privateChatService = inject(PrivateChatService);
  private userService = inject(UserService);
  private authService = inject(Auth);

  constructor() {

    afterRenderEffect(() => {
      this.scrollToBottom();
    })
  }
  
  //TODO - przeniesc logike pobierania danych do serwisu, bo on bedzie mial sygnal, kto jest user1 i user2

  localUserId = this.authService.getUserId();

  //private chatId = input.required<number>;
  private chatId = 1;
  private user1Id = 1;
  private user2Id = 2;

  privateChatMessagesResource = this.privateChatService.privateChatMessagesResource(this.chatId);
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

  private scrollToBottom() : void {
    const div = this.messageChatHistory.nativeElement;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

  sendMessage() : void { 
    if(this.messageContent() != '') {
      this.privateChatService.sendPrivateChatMessage(this.chatId, this.localUserId!, this.messageContent(), null)
        .subscribe(() => {
            this.privateChatMessagesResource.reload();
            this.messageContent.set('');
        });
    }
  }

  setEditingMessage(messageId : number, content : string) : void {
    this.editingMessageId.set(messageId);
    this.messageEditContent.set(content);
  }

  closeEdit() : void {
    this.editingMessageId.set(null);
  }

  updateMessage() : void {
    if(this.messageEditContent() != ''){
      this.privateChatService.updatePrivateChatMessage(this.editingMessageId()!, this.chatId, this.messageEditContent())
        .subscribe(() => {
          this.privateChatMessagesResource.reload();
          this.messageEditContent.set('');
          this.editingMessageId.set(null);
        });
    }
  }

  deleteMessage(id : number) : void {
    this.privateChatService.deletePrivateChatMessage(id, this.chatId)
      .subscribe(() => {
        this.privateChatMessagesResource.reload();
        console.log('delting message ' + id);
      });
  }
}
