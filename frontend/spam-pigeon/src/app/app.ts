import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterOutlet } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons'

addIcons({
  'close-outline': closeOutline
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
