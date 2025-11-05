import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterOutlet } from '@angular/router';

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
