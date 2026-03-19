import { Component, input } from '@angular/core';

@Component({
  selector: 'app-initial-message-nest-text-chat',
  imports: [],
  templateUrl: './initial-message-nest-text-chat.html',
  styleUrl: './initial-message-nest-text-chat.scss',
})
export class InitialMessageNestTextChat {

  public textChannelName = input.required<string>();

}
