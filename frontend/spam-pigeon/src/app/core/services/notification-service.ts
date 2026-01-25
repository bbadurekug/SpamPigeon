import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationPayload, NotificationUserViewModel } from '../../shared/notifications/notification-user-view-model/notification-user-view-model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private snackBar: MatSnackBar) {}

  show(payload: NotificationPayload) {
    this.snackBar.openFromComponent(NotificationUserViewModel, {
      data: payload,
      duration: 80000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: 'notification-snackbar'
    })
  }
}
