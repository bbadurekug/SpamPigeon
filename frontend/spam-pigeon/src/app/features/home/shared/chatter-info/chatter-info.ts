import { Component, input } from '@angular/core';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { ChatUser } from '../message-chat-history/message-chat-history';

@Component({
  selector: 'app-chatter-info',
  imports: [Base64ImagePipe],
  templateUrl: './chatter-info.html',
  styleUrl: './chatter-info.scss'
})
export class ChatterInfo {

  public chatterInfoStatus = input.required<boolean>();
  public chatter = input.required<ChatUser | undefined>();

}
