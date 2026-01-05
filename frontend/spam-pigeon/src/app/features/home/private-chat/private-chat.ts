import { afterEveryRender, Component, computed, effect, ElementRef, inject, model, signal, viewChild, ViewChild } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";
import { PrivateChatService } from '../../../core/services/private-chat-service';
import { UserService } from '../../../core/services/user';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { Nest, Nests } from '../../../core/services/nests';

@Component({
  selector: 'app-private-chat',
  imports: [IonIcon, DatePipe, FormsModule],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})
export class PrivateChat {
  
  @ViewChild('messageChatHistory') private messageChatHistory! : ElementRef;
  @ViewChild('messageInput') private messageInput! : ElementRef;

  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  messageContent = model('');
  messageEditContent = model('');
  editingMessageId = signal<number | null>(null);
  replyingMessageId = signal<number | null>(null);

  private privateChatService = inject(PrivateChatService);
  private userService = inject(UserService);
  private authService = inject(Auth);
  private nestService = inject(Nests)

  constructor() {

    afterEveryRender(() => {
      this.scrollToBottom();
    })

    effect(() => {
      const input = this.messageEditInput();

      if (input) {
        input.nativeElement.focus();
      }
    })
  }

  //TODO - zamienic logike odsiezania na signalR (aktualnie troche nieoptymalne, ale dziala)

  private refetchInterval : any;

  ngOnInit() {
    this.refetchInterval = setInterval(() => {
      this.privateChatMessagesResource.reload();
    }, 50000);
  }

  ngOnDestroy() {
    clearInterval(this.refetchInterval);
  }
  
  //TODO - przeniesc logike pobierania danych do serwisu, bo on bedzie mial sygnal, kto jest user1 i user2

  localUserId = this.authService.getUserId();

  //private chatId = input.required<number>;
  private chatId = this.privateChatService.chatId;
  private user1Id = this.privateChatService.user1Id;
  private user2Id = this.privateChatService.user2Id;

  privateChatMessagesResource = this.privateChatService.privateChatMessagesResource(this.chatId());
  user1Resource = this.userService.userDataResource(this.user1Id());
  user2Resource = this.userService.userDataResource(this.user2Id());

  //jezeli user1 chatu jest taki sam jak lokalny, to user2 jest obcy
  chatter = computed(() => {
    if(this.localUserId == this.user1Id()){
      return this.user2Id();
    } else {
      return this.user1Id();
    }
  });

  //TODO zoptymalizowac kod, zeby robic 2 GET'y, a nie 4

  localUserResource = this.userService.userDataResource(this.localUserId!);
  chatterResource = this.userService.userDataResource(this.chatter());

  localUserNestsResource = this.nestService.userNestsResouce(this.localUserId);

  commonNests = computed(() => {
    const nests = this.localUserNestsResource.value() ?? [];

    return nests.filter(nest => 
      nest.Members.filter(member => member === this.chatter())
    );
  });

  private scrollToBottom() : void {
    const div = this.messageChatHistory.nativeElement;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

  shouldSeparate(id : number) : boolean {

    const messages = this.privateChatMessagesResource.value();

    if (!messages) {
      return false;
    }

    const messageIndex = messages.findIndex(m => m.Id === id);

    if (messageIndex === -1) {
      return false;
    }

    //Pierwsza wiadomosc

    if (messageIndex === 0) {
      return true;
    }

    //Daty w formacie ISO

    const currentDate = new Date(messages[messageIndex].CreatedAt);
    const previousDate = new Date(messages[messageIndex-1].CreatedAt);

    if (currentDate.toLocaleDateString() !== previousDate.toLocaleDateString()) {
      console.log(messageIndex + messages[messageIndex].CreatedAt.split('T')[0] + messages[messageIndex-1].CreatedAt.split('T')[0]);
      return true;
    }

    return false;
  }

  sendMessage() : void { 
    if(this.messageContent() != '') {
      this.privateChatService.sendPrivateChatMessage(this.chatId(), this.localUserId!, this.messageContent(), null)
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
    const editedMessage = this.privateChatMessagesResource.value()?.find(m => m.Id === this.editingMessageId());

    if(this.messageEditContent() != '' && editedMessage && this.messageEditContent().trim() != editedMessage?.Content){
      this.privateChatService.updatePrivateChatMessage(this.editingMessageId()!, this.chatId(), this.messageEditContent())
        .subscribe(() => {
          this.privateChatMessagesResource.reload();
          this.messageEditContent.set('');
          this.editingMessageId.set(null);
        });
    } else {
      this.closeEdit();
    }
  }

  deleteMessage(id : number) : void {
    this.privateChatService.deletePrivateChatMessage(id, this.chatId())
      .subscribe(() => {
        this.privateChatMessagesResource.reload();
      });
  }

  replyToMessage(id : number) : void {
    this.replyingMessageId.set(id);

    this.messageInput.nativeElement.focus();
  }

  sendReplyMessage() : void {
    if(this.messageContent() != '') {
      this.privateChatService.sendPrivateChatMessage(this.chatId(), this.localUserId!, this.messageContent(), this.replyingMessageId())
        .subscribe(() => {
            this.privateChatMessagesResource.reload();
            this.messageContent.set('');
            this.replyingMessageId.set(null);
        });
    }
  }

  replyingToMessageExists(id : number) : boolean {
    const replyedToMessage = this.privateChatMessagesResource.value()?.find(m => m.Id === id);

    if (replyedToMessage != undefined) {
      return true;
    } else {
      return false;
    }
  }

  getReplyedToMessagePicture(id : number) : string {
    const replyedToMessage = this.privateChatMessagesResource.value()?.find(m => m.Id === id);

    const replyedToUser = replyedToMessage?.AuthorId;

    return replyedToUser === this.localUserId ? this.localUserResource.value()?.ImageData! : this.chatterResource.value()?.ImageData!;
  }

  getReplyedToMessageNickname(id : number) : string {
    const replyedToMessage = this.privateChatMessagesResource.value()?.find(m => m.Id === id);

    const replyedToUser = replyedToMessage?.AuthorId;

    return replyedToUser === this.localUserId ? this.localUserResource.value()?.DisplayedName! : this.chatterResource.value()?.DisplayedName!;
  }

  getReplyedToMessageContent(id : number) : string {
    const replyedToMessage = this.privateChatMessagesResource.value()?.find(m => m.Id === id);
    
    return replyedToMessage?.Content!;
  }

  cancelReplying() : void {
    this.replyingMessageId.set(null);
  }

  hasCommonNests() : boolean {
    if (this.commonNests().length == 0) {
      return false
    }
    
    return true;
  }
}
