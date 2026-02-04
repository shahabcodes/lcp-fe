import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { FloatLabelModule } from 'primeng/floatlabel';
import { PasswordModule } from 'primeng/password';

import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    InputTextModule,
    ButtonModule,
    CheckboxModule,
    MessageModule,
    FloatLabelModule,
    PasswordModule,
  ],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <div class="logo">
            <span class="logo-icon">LCP</span>
          </div>
          <h1>Low-Code Platform</h1>
          <p>Sign in to your account</p>
        </div>

        <form (ngSubmit)="login()" class="login-form">
          @if (error()) {
            <p-message severity="error" [text]="error()!" styleClass="w-full mb-4"></p-message>
          }

          <div class="form-field">
            <p-floatlabel>
              <input
                pInputText
                id="username"
                [(ngModel)]="username"
                name="username"
                class="w-full"
                [disabled]="loading()"
              />
              <label for="username">Username</label>
            </p-floatlabel>
          </div>

          <div class="form-field">
            <p-floatlabel>
              <p-password
                inputId="password"
                [(ngModel)]="password"
                name="password"
                [feedback]="false"
                [toggleMask]="true"
                styleClass="w-full"
                inputStyleClass="w-full"
                [disabled]="loading()"
              ></p-password>
              <label for="password">Password</label>
            </p-floatlabel>
          </div>

          <div class="form-options">
            <div class="remember-me">
              <p-checkbox
                [(ngModel)]="rememberMe"
                name="rememberMe"
                [binary]="true"
                inputId="rememberMe"
              ></p-checkbox>
              <label for="rememberMe">Remember me</label>
            </div>
            <a href="#" class="forgot-link">Forgot password?</a>
          </div>

          <p-button
            type="submit"
            label="Sign In"
            [loading]="loading()"
            [disabled]="!username || !password"
            styleClass="w-full"
          ></p-button>
        </form>

        <div class="demo-accounts">
          <p>Demo Accounts:</p>
          <div class="demo-list">
            <button type="button" class="demo-account" (click)="fillDemo('admin', 'admin123')">
              <strong>Admin</strong>
              <span>admin / admin123</span>
            </button>
            <button type="button" class="demo-account" (click)="fillDemo('manager', 'manager123')">
              <strong>Manager</strong>
              <span>manager / manager123</span>
            </button>
            <button type="button" class="demo-account" (click)="fillDemo('viewer', 'viewer123')">
              <strong>Viewer</strong>
              <span>viewer / viewer123</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1rem;
    }

    .login-card {
      background: #ffffff;
      border-radius: 1rem;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
      padding: 2.5rem;
      width: 100%;
      max-width: 400px;
    }

    .login-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .logo {
      display: flex;
      justify-content: center;
      margin-bottom: 1rem;
    }

    .logo-icon {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
      font-weight: 700;
      font-size: 1.5rem;
      padding: 1rem 1.5rem;
      border-radius: 1rem;
    }

    .login-header h1 {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      color: #1e293b;
    }

    .login-header p {
      margin: 0;
      color: #64748b;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
    }

    .form-options {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .remember-me {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .remember-me label {
      font-size: 0.875rem;
      color: #64748b;
      cursor: pointer;
    }

    .forgot-link {
      font-size: 0.875rem;
      color: #4f46e5;
      text-decoration: none;
    }

    .forgot-link:hover {
      text-decoration: underline;
    }

    .demo-accounts {
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e2e8f0;
    }

    .demo-accounts p {
      margin: 0 0 0.75rem 0;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94a3b8;
    }

    .demo-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .demo-account {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: all 0.2s;
      text-align: left;
      width: 100%;
    }

    .demo-account:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
    }

    .demo-account strong {
      color: #1e293b;
      font-size: 0.875rem;
    }

    .demo-account span {
      color: #64748b;
      font-size: 0.75rem;
      font-family: monospace;
    }

    .w-full {
      width: 100%;
    }

    .mb-4 {
      margin-bottom: 1rem;
    }

    :host ::ng-deep .p-password {
      width: 100%;
    }
  `],
})
export class LoginComponent {
  username = '';
  password = '';
  rememberMe = false;
  loading = signal(false);
  error = signal<string | null>(null);

  private returnUrl = '/';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    // Redirect if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigate([this.returnUrl]);
    }
  }

  fillDemo(username: string, password: string): void {
    this.username = username;
    this.password = password;
  }

  login(): void {
    if (!this.username || !this.password) return;

    this.loading.set(true);
    this.error.set(null);

    this.authService
      .login({
        username: this.username,
        password: this.password,
        rememberMe: this.rememberMe,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate([this.returnUrl]);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(err.message || 'Login failed');
        },
      });
  }
}
