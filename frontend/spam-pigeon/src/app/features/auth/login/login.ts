import { Component } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { Auth } from '../../../core/services/auth'

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})

export class Login {
  login: string = '';
  password: string = '';


  constructor(private authService: Auth) {}

  onLogin(): void {
    this.authService.login({login: this.login, password: this.password}).subscribe({
      next: () => {
        console.log("zalogowano!");
      },
      error: (err) => {
        console.error(err);
      }
    });

  }

}
