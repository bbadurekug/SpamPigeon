import { Component, input } from '@angular/core';
import { ChatUser } from '../message-chat-history/message-chat-history';
import { FileUrlPipe } from "../../../../shared/pipes/file-url-pipe";

@Component({
  selector: 'app-chatter-info',
  imports: [FileUrlPipe],
  templateUrl: './chatter-info.html',
  styleUrl: './chatter-info.scss'
})
export class ChatterInfo {

  public chatterInfoStatus = input.required<boolean>();
  public chatter = input.required<ChatUser | undefined>();

}
