import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterOutlet } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline, arrowBackOutline, arrowForwardOutline, mailOutline, save, addCircle, add, checkmarkCircle, closeCircle, ellipsisVertical, settings, personAdd, call, videocam, send, happy, pencil, trash, returnUpBack, chevronForward, mic, headset } from 'ionicons/icons';
import { FriendshipNotificationService } from './core/services/notifications/friendship-notification-service';
import { SignalrService } from './core/services/signalr-service';
import { enviroment } from '../enviroments/enviroment';
import { closeOutline, arrowBackOutline, arrowForwardOutline, mailOutline, save, addCircle, add, checkmarkCircle, closeCircle, ellipsisVertical, settings, personAdd, call, videocam, send, happy, pencil, trash, returnUpBack, chevronForward, mic, headset, people, person } from 'ionicons/icons';

addIcons({
  'close-outline': closeOutline,
  'arrow-back-outline': arrowBackOutline,
  'arrow-forward-outline': arrowForwardOutline,
  'mail-outline': mailOutline,
  'save': save,
  'add-circle': addCircle,
  'call': call,
  'videocam': videocam,
  'send': send,
  'happy': happy,
  'pencil': pencil,
  'trash': trash,
  'return-up-back': returnUpBack,
  'chevron-forward': chevronForward,
  'close-circle': closeCircle,
  'mic': mic,
  'add': add,
  'headset': headset,
  'settings': settings,
  'checkmark-circle': checkmarkCircle,
  'ellipsis-vertical' : ellipsisVertical,
  'person-add': personAdd,
  'people': people,
  'person': person
});

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, MatDialogModule],
  template: `
    <main>
      <router-outlet />
    </main>
  `,
  styles: [],
})
export class App {

  protected readonly title = signal('spam-pigeon');
  private apiUrl = enviroment.apiUrl;

  private signalR = inject(SignalrService)

  constructor() {
    this.signalR.startConnection(`${this.apiUrl}/listing/notifications`)
      .catch(err => console.error('SignalR connection error', err))
  }
}
