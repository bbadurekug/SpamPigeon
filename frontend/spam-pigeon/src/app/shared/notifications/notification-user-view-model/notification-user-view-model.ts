import { Component, inject, Inject } from '@angular/core';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import { Base64ImagePipe } from "../../pipes/base64-image-pipe";
import { MatAnchor } from "@angular/material/button";

export interface NotificationPayload {
  title?: string;
  message: string;
  imageData?: string;
  actions?: Array<{
    label: string;
    action: () => void;
  }>;
}

@Component({
  selector: 'app-notification-user-view-model',
  imports: [Base64ImagePipe, MatAnchor],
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
