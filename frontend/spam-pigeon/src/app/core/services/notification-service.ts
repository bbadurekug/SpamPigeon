import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationUserViewModel } from '../../shared/notifications/notification-user-view-model/notification-user-view-model';

export interface NotificationPayload {
  title?: string;
  message: string;
  imageData?: string;
  actions?: Array<{
    label: string;
    action: () => void;
  }>;

}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  private audio = new Audio('/assets/sounds/notification.mp3');

  show(payload: NotificationPayload) {
    this.playSound();
    this.snackBar.openFromComponent(NotificationUserViewModel, {
      data: payload,
      duration: 6000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: 'notification-snackbar',
    })
  }

  playSound() {
    this.audio.currentTime = 0;
    this.audio.volume = 0.3;
    this.audio.play().catch(() => {

    })
  }

  unlockAudio() {
  this.audio.play()
    .then(() => this.audio.pause())
    .catch(() => {});
}

  dismiss() {
    this.snackBar.dismiss();
  }
}
