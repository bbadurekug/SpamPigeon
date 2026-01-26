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

  show(payload: NotificationPayload) {
    this.snackBar.openFromComponent(NotificationUserViewModel, {
      data: payload,
      duration: 8000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: 'notification-snackbar',
    })
  }

  dismiss() {
    this.snackBar.dismiss();
  }
}
