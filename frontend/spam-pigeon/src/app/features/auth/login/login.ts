import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Auth } from '../../../core/services/auth'
import { Router, RouterLink } from '@angular/router';
import { NotificationService } from '../../../core/services/notification-service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})

export class Login {

  private authService = inject(Auth);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  protected notificationService = inject(NotificationService)

  errorMessage = signal<string | null>(null);

  loginForm = this.fb.nonNullable.group({
    login: ['', Validators.required],
    password: ['', Validators.required]
  })


  onLogin(): void {

    this.errorMessage.set(null);

    if (this.loginForm.invalid) {
      this.errorMessage.set('Uzupełnij login i hasło');
      this.loginForm.markAllAsTouched();
      return;
    }


    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.router.navigate(['/home']);
      },
      error: (err) => {
        switch (err.status) {
          case 400:
            this.errorMessage.set('Nieprawidłowe dane logowania!');
            break;
          default:
            this.errorMessage.set('Coś poszło nie tak!');
        }
      }
    });

  }

}
