import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import { SignalrService } from './signalr-service';

interface LoginRequest {
  login: string;
  password: string;
}

interface RegisterRequest {
  nick: string;
  displayedName: string;
  email: string;
  password: string;
  confirmedPassword: string;
  gender: number;
  dateOfBirth: string;
}

interface LoginResponse {
  userId: number;
}


@Injectable({
  providedIn: 'root'
})


export class Auth {
  private apiUrl = enviroment.apiUrl;

  private http = inject(HttpClient);
  private signalR = inject(SignalrService);


  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/tokens`, credentials, {withCredentials: true})
      .pipe(tap(
        response => {
          sessionStorage.setItem("userId", response.userId.toString());
          this.signalR.startConnection();
      }),
    );
  }

  register(credentials: RegisterRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/users`, credentials)
      .pipe(
        tap(() => this.signalR.stopConnection())
      );
  }

  logout() {
    return this.http.delete(`${this.apiUrl}/tokens`, { withCredentials: true })
    .pipe(tap(() => {
      sessionStorage.removeItem("userId");
      this.signalR.stopConnection();
    }));
  }

  getUserId(): number | null {
    const id = sessionStorage.getItem("userId");
    return id ? +id : null;
  }
}

