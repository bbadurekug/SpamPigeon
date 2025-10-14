import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})

export class Register {

  nick: string = "";
  displayedName: string = "";
  email: string = ""
  password: string = "";
  confirmedPassword: string = "";
  gender: number = 1;
  dateOfBirth: Date = new Date();

  constructor(private authService: Auth, private router: Router) {}


  onRegister(): void {

    const body = {
      nick: this.nick,
      displayedName: this.displayedName,
      email: this.email,
      password: this.password,
      confirmedPassword: this.confirmedPassword,
      gender: Number(this.gender),
      dateOfBirth: new Date(this.dateOfBirth).toISOString()
    };
    console.log(body);

    this.authService.register(body).subscribe({
      next: () => {
        console.log("register successfull!");
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

}
