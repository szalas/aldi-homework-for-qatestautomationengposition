import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly validUsername = environment.validUsername;
  readonly validPassword = environment.validPassword;

  username = signal('');
  password = signal('');
  errorMessage = signal('');
  loggedIn = signal(false);

  login(): void {
    if (
      this.username() === this.validUsername &&
      this.password() === this.validPassword
    ) {
      this.loggedIn.set(true);
      this.errorMessage.set('');
      return;
    }

    this.errorMessage.set('Invalid username or password.');
  }

  logout(): void {
    this.loggedIn.set(false);
    this.username.set('');
    this.password.set('');
    this.errorMessage.set('');
  }
}
