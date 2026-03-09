import { Component } from '@angular/core';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-nest-voice-chat',
  imports: [Base64ImagePipe, IonIcon],
  templateUrl: './nest-voice-chat.html',
  styleUrl: './nest-voice-chat.scss',
})
export class NestVoiceChat {

}
