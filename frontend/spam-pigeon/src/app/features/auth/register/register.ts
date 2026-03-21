import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';


const ERROR_CODE_MESSAGES: Record<string, string> = {
  USER_JUST_EXISTS: 'Ten nick lub email jest już zajęty',
  EmailValidator: 'Niepoprawny format adresu email',
};

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})

export class Register {

  private authService = inject(Auth);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  errorMessage = signal<string | null>(null);
  fieldErrors = signal<Record<string, string>>({});

  registerForm = this.fb.nonNullable.group({
    nick: ['', Validators.required],
    displayedName: ['', Validators.required],
    email: ['', [Validators.required]],
    password: ['', Validators.required],
    confirmedPassword: ['', Validators.required],
    gender: ['', Validators.required],
    dateOfBirth: ['', Validators.required]
  });

  onRegister(): void {
    this.errorMessage.set(null);
    this.fieldErrors.set({});

    if (this.registerForm.invalid) {
      this.errorMessage.set('Uzupełnij wszystkie pola poprawnie!');
      this.registerForm.markAllAsTouched();
      return;
    }

    const { password, confirmedPassword } = this.registerForm.getRawValue();
    if (password !== confirmedPassword) {
      this.errorMessage.set('Hasła nie są identyczne!');
      return;
    }

    const raw = this.registerForm.getRawValue();

    const body = {
      ...raw,
      gender: Number(raw.gender),
      dateOfBirth: new Date(raw.dateOfBirth).toISOString()
    };

    this.authService.register(body).subscribe({
      next: () => this.router.navigate(['/login']),
      error: (err) => {
        this.errorMessage.set(err?.error?.message || 'Coś poszło nie tak!');
        for (const e of err.error.errors) {
          this.errorMessage.set(ERROR_CODE_MESSAGES[e.errorCode]);
        }
    }
    });
  }
}
