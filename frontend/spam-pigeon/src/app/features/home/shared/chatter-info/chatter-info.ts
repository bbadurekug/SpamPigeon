import { Component, input, model } from '@angular/core';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";

@Component({
  selector: 'app-chatter-info',
  imports: [Base64ImagePipe],
  templateUrl: './chatter-info.html',
  styleUrl: './chatter-info.scss'
})
export class ChatterInfo {

  protected chatterInfoStatus = model.required<boolean>();

  //TODO change to an interface so all data is sent as one variable?

  protected chatterId = input.required<number>();
  protected chatterImage = input.required<string>();
  protected chatterNickname = input.required<string>();
  protected chatterDisplayedName = input.required<string>();
  protected chatterBio = input.required<string>();

}
