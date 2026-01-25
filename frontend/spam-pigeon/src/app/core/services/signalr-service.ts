import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';

@Injectable({
  providedIn: 'root',
})
export class SignalrService {
  private hubConnection?: signalR.HubConnection;

  startConnection(url: string) {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(url, { withCredentials: true })
      .withAutomaticReconnect()
      .build();
    return this.hubConnection.start();
  }

  stopConnection() {
    return this.hubConnection?.stop();
  }

  on<T>(method: string, callback: (data: T) => void) {
    this.hubConnection?.on(method, callback);
  }
}
