import { Component, computed, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { MenuModule } from 'primeng/menu';
import { BadgeModule } from 'primeng/badge';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MenubarModule,
    ButtonModule,
    AvatarModule,
    MenuModule,
    BadgeModule,
    OverlayPanelModule,
  ],
  template: `
    <header class="app-header">
      <div class="header-left">
        <button
          pButton
          type="button"
          icon="pi pi-bars"
          class="p-button-text p-button-rounded"
          (click)="toggleSidebar.emit()"
        ></button>
        <a routerLink="/" class="app-logo">
          <span class="logo-icon">LCP</span>
          <span class="logo-text">Low-Code Platform</span>
        </a>
      </div>

      <div class="header-center">
        <!-- Search bar could go here -->
      </div>

      <div class="header-right">
        <!-- Notifications -->
        <button
          pButton
          type="button"
          icon="pi pi-bell"
          class="p-button-text p-button-rounded"
          pBadge
          value="3"
          severity="danger"
        ></button>

        <!-- User Menu -->
        <div class="user-menu" (click)="userMenu.toggle($event)">
          <p-avatar
            [label]="userInitials()"
            shape="circle"
            [style]="{ 'background-color': '#4f46e5', color: '#ffffff' }"
          ></p-avatar>
          <div class="user-info">
            <span class="user-name">{{ user()?.displayName }}</span>
            <span class="user-role">{{ user()?.roles?.[0] }}</span>
          </div>
          <i class="pi pi-chevron-down"></i>
        </div>

        <p-menu #userMenu [model]="userMenuItems" [popup]="true"></p-menu>
      </div>
    </header>
  `,
  styles: [`
    .app-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 60px;
      padding: 0 1rem;
      background: #ffffff;
      border-bottom: 1px solid #e5e7eb;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .app-logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      text-decoration: none;
      color: inherit;
    }

    .logo-icon {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
      font-weight: 700;
      font-size: 0.875rem;
      padding: 0.5rem 0.75rem;
      border-radius: 0.5rem;
    }

    .logo-text {
      font-weight: 600;
      font-size: 1.125rem;
      color: #1f2937;
    }

    .header-center {
      flex: 1;
      display: flex;
      justify-content: center;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .user-menu {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .user-menu:hover {
      background-color: #f3f4f6;
    }

    .user-info {
      display: flex;
      flex-direction: column;
    }

    .user-name {
      font-weight: 500;
      font-size: 0.875rem;
      color: #1f2937;
    }

    .user-role {
      font-size: 0.75rem;
      color: #6b7280;
    }

    @media (max-width: 768px) {
      .logo-text,
      .user-info {
        display: none;
      }
    }
  `],
})
export class HeaderComponent {
  toggleSidebar = output<void>();

  user = computed(() => this.authService.user());

  userInitials = computed(() => {
    const user = this.user();
    if (!user) return '?';
    return (
      (user.firstName?.charAt(0) ?? '') + (user.lastName?.charAt(0) ?? '')
    ).toUpperCase();
  });

  userMenuItems: MenuItem[] = [
    {
      label: 'Profile',
      icon: 'pi pi-user',
      routerLink: '/profile',
    },
    {
      label: 'Settings',
      icon: 'pi pi-cog',
      routerLink: '/settings',
    },
    { separator: true },
    {
      label: 'Sign Out',
      icon: 'pi pi-sign-out',
      command: () => this.logout(),
    },
  ];

  constructor(private authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
