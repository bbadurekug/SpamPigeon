import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterOutlet } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline, arrowBackOutline, arrowForwardOutline, mailOutline, save, addCircle, call, videocam, send, happy, pencil, trash, returnUpBack, chevronForward, closeCircle, mic, headset, settings, checkmarkCircle, ellipsisVertical } from 'ionicons/icons'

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
  'headset': headset,
  'settings': settings,
  'checkmark-circle': checkmarkCircle,
  'ellipsis-vertical' : ellipsisVertical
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
}
