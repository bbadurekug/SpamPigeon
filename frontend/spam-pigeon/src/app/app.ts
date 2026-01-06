import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterOutlet } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline, arrowBackOutline, arrowForwardOutline, mailOutline, save, addCircle, add, checkmarkCircle, closeCircle, ellipsisVertical, settings, personAdd } from 'ionicons/icons'

addIcons({
  'close-outline': closeOutline,
  'arrow-back-outline': arrowBackOutline,
  'arrow-forward-outline': arrowForwardOutline,
  'mail-outline': mailOutline,
  'save': save,
  'add-circle': addCircle,
  'add': add,
  'checkmark-circle': checkmarkCircle,
  'close-circle' : closeCircle,
  'ellipsis-vertical' : ellipsisVertical,
  'settings': settings,
  'person-add': personAdd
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
