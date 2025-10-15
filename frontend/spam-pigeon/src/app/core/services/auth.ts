import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';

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


@Injectable({
  providedIn: 'root'
})


export class Auth {
  private apiUrl = enviroment.apiUrl;

  constructor(private http: HttpClient) {}

  login(credentials: LoginRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/tokens`, credentials, {withCredentials: true});
  }

  register(credentials: RegisterRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/users`, credentials);
  }

}

