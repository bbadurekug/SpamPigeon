import { Component, input, model } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";

export interface ChatTopBarAction {
  icon: string;
  label: string;
  logic: () => void;
}

@Component({
  selector: 'app-chat-top-bar',
  imports: [IonIcon, Base64ImagePipe],
  templateUrl: './chat-top-bar.html',
  styleUrl: './chat-top-bar.scss',
})

export class ChatTopBar {
  
  public chatterInfoStatus = model.required<boolean>();

  public actions = input.required<ChatTopBarAction[]>();
  public image = input.required<string>();
  public name = input.required<string>();

}
