import { Component, input, model } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";
import { FileUrlPipe } from "../../../../shared/pipes/file-url-pipe";

export interface ChatTopBarAction {
  icon: string;
  label: string;
  logic: () => void;
}

@Component({
  selector: 'app-chat-top-bar',
  imports: [IonIcon, FileUrlPipe],
  templateUrl: './chat-top-bar.html',
  styleUrl: './chat-top-bar.scss',
})

export class ChatTopBar {

  public actions = input.required<ChatTopBarAction[] | undefined>();
  public picture = input.required<string | undefined>();
  public name = input.required<string | undefined>();

  protected isAsset() : boolean {
    if (this.picture()?.startsWith('/assets')) return true;
    
    return false;
  }

}
