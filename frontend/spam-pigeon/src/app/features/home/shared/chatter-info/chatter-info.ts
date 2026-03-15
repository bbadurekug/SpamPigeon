import { Component, input, model } from '@angular/core';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { User } from '../../../../core/services/user';

@Component({
  selector: 'app-chatter-info',
  imports: [Base64ImagePipe],
  templateUrl: './chatter-info.html',
  styleUrl: './chatter-info.scss'
})
export class ChatterInfo {

  public chatterInfoStatus = model.required<boolean>();

  //TODO what if chatter is null

  public chatter = input.required<User | undefined>();
}
