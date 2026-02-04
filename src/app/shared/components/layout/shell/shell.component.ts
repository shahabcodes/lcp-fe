import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, SidebarComponent],
  template: `
    <div class="app-shell">
      <app-header (toggleSidebar)="toggleSidebar()"></app-header>
      <app-sidebar [collapsed]="sidebarCollapsed()"></app-sidebar>
      <main class="app-main" [class.sidebar-collapsed]="sidebarCollapsed()">
        <div class="main-content">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .app-shell {
      min-height: 100vh;
      background-color: #f8fafc;
    }

    .app-main {
      margin-left: 260px;
      margin-top: 60px;
      min-height: calc(100vh - 60px);
      transition: margin-left 0.2s ease;
    }

    .app-main.sidebar-collapsed {
      margin-left: 60px;
    }

    .main-content {
      padding: 1.5rem;
    }

    @media (max-width: 768px) {
      .app-main {
        margin-left: 0;
      }

      .app-main.sidebar-collapsed {
        margin-left: 0;
      }
    }
  `],
})
export class ShellComponent {
  sidebarCollapsed = signal(false);

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }
}
