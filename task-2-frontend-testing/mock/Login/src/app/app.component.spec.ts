import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { environment } from '../../environments/environment';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should log in with valid credentials', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.username.set(environment.validUsername);
    app.password.set(environment.validPassword);
    app.login();

    expect(app.loggedIn()).toBeTrue();
    expect(app.errorMessage()).toBe('');
  });

  it('should reject an invalid password', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.username.set(environment.validUsername);
    app.password.set('wrong-password');
    app.login();

    expect(app.loggedIn()).toBeFalse();
    expect(app.errorMessage()).toBe('Invalid username or password.');
  });
});
