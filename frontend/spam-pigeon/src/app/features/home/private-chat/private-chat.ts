import { afterNextRender, Component, effect, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";
import { PrivateChatMessage, PrivateChatService } from '../../../core/services/private-chat-service';

@Component({
  selector: 'app-private-chat',
  imports: [IonIcon],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})
export class PrivateChat {
  
  @ViewChild('messageChatHistory') private messageChatHistory! : ElementRef;

  //TODO - zmienic typ na interfejs wiadomosci czatu
  messages = signal<PrivateChat[]>([]);

  private privateCharService = inject(PrivateChatService);

  constructor() {

    afterNextRender(() => {
      this.scrollToBottom();
    })
  }

  private scrollToBottom() : void{
    const div = this.messageChatHistory.nativeElement;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

}
