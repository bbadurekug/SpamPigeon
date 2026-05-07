import { Component, EventEmitter, inject, Output } from '@angular/core';
import { UserService } from '../../../core/services/user';
import { IonIcon } from '@ionic/angular/standalone';
import { enviroment } from '../../../../enviroments/enviroment';
import { FileUrlPipe } from '../../../shared/pipes/file-url-pipe';

@Component({
  selector: 'app-user-bar',
  imports: [IonIcon, FileUrlPipe],
  templateUrl: './user-bar.html',
  styleUrl: './user-bar.scss'
})
export class UserBar {

  @Output() openSettings = new EventEmitter<void>();

  private userService = inject(UserService);
  
  protected filerApiUrl = enviroment.filerApiUrl;

  protected currentUserResource = this.userService.currentUserResource;

  onOpenSettings(){
    this.openSettings.emit();
  }

}
