import { Component } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { Auth } from '../../../core/services/auth'
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../../core/services/user';
import { Channels } from '../../../core/services/channels';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})

export class Login {
  login: string = '';
  password: string = '';


  constructor(private authService: Auth, private router: Router, private userService: UserService, private channelService: Channels) {}

  onLogin(): void {
    this.userService.getUserData(1).subscribe(user => {
      console.log(user.Nick);
    });

    this.channelService.getUserChannels(1).subscribe(channels => {
      console.log(channels);
    });

    this.authService.login({login: this.login, password: this.password}).subscribe({
      next: () => {
        this.router.navigate(['/home']);
      },
      error: (err) => {
        console.error(err);
      }
    });

  }

}
