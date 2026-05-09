import { Component, inject, Inject } from '@angular/core';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import { MatAnchor } from "@angular/material/button";
import { NotificationPayload } from '../../../core/services/notification-service';
import { FileUrlPipe } from "../../pipes/file-url-pipe";

@Component({
  selector: 'app-notification-user-view-model',
  imports: [MatAnchor, FileUrlPipe],
  templateUrl: './notification-user-view-model.html',
  styleUrl: './notification-user-view-model.scss',
})
export class NotificationUserViewModel {

  data = inject<NotificationPayload>(MAT_SNACK_BAR_DATA);
  snackRef = inject(MatSnackBarRef<NotificationUserViewModel>);

  run(action: () => void) {
    action();
    this.snackRef.dismiss();
  }
}
