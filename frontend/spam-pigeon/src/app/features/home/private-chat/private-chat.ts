import { Component } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-private-chat',
  imports: [IonIcon],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})
export class PrivateChat {
  
  messages: any;

}
