import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthSessionService } from '../../../../core/services/auth-session';
import { Child } from '../../test/child/child';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, RouterLink, Child],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  private authSession = inject(AuthSessionService);
  private router = inject(Router);


  homeTitle = 'Welcome to the Home Page!';
  message = '';
  sentMessage = '';
  receivedMessage = '';

  receiveData(message: string): void {
    this.receivedMessage = message;
  }

  sendToChild(): void {
    this.sentMessage = this.message.trim();
  }

  signOut(): void {
    this.authSession.clear();
    void this.router.navigateByUrl('/login');
  }
}
