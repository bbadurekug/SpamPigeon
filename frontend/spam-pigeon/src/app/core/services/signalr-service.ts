import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { enviroment } from '../../../enviroments/enviroment';

@Injectable({
  providedIn: 'root',
})
export class SignalrService {
  private hubConnection: signalR.HubConnection;
  private apiUrl = enviroment.apiUrl;

  constructor() {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${this.apiUrl}/listing/notifications`, { withCredentials: true })
      .withAutomaticReconnect()
      .build();
  }

  async startConnection() {
    return await this.hubConnection.start();
  }

  stopConnection() {
    return this.hubConnection.stop();
  }

  on<T>(method: string, callback: (data: T) => void) {
    this.hubConnection.on(method, callback);
  }

  async send(method: string, ...args: any[]) {
    return await this.hubConnection.invoke(method, ...args);
  }
}
