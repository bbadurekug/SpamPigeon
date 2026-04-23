import { Component, input } from '@angular/core';
import { ChatUser } from '../message-chat-history/message-chat-history';

@Component({
  selector: 'app-chatter-info',
  imports: [],
  templateUrl: './chatter-info.html',
  styleUrl: './chatter-info.scss'
})
export class ChatterInfo {

  public chatterInfoStatus = input.required<boolean>();
  public chatter = input.required<ChatUser | undefined>();

}
