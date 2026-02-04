import { Component, input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PanelMenuModule } from 'primeng/panelmenu';
import { TooltipModule } from 'primeng/tooltip';
import { MenuItem } from 'primeng/api';
import { AuthService } from '../../../../core/auth/auth.service';
import { PermissionService } from '../../../../core/auth/permission.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, PanelMenuModule, TooltipModule],
  template: `
    <aside class="app-sidebar" [class.collapsed]="collapsed()">
      <nav class="sidebar-nav">
        @if (!collapsed()) {
          <p-panelMenu [model]="menuItems()" [multiple]="false"></p-panelMenu>
        } @else {
          <ul class="collapsed-menu">
            @for (item of menuItems(); track item.label) {
              <li>
                <a
                  [routerLink]="item.routerLink"
                  routerLinkActive="active"
                  [pTooltip]="item.label"
                  tooltipPosition="right"
                  class="collapsed-menu-item"
                >
                  <i [class]="item.icon"></i>
                </a>
              </li>
            }
          </ul>
        }
      </nav>

      <div class="sidebar-footer">
        @if (!collapsed()) {
          <div class="version-info">
            <span>v1.0.0</span>
          </div>
        }
      </div>
    </aside>
  `,
  styles: [`
    .app-sidebar {
      width: 260px;
      height: calc(100vh - 60px);
      position: fixed;
      top: 60px;
      left: 0;
      background: #ffffff;
      border-right: 1px solid #e5e7eb;
      display: flex;
      flex-direction: column;
      transition: width 0.2s ease;
      z-index: 999;
      overflow-y: auto;
    }

    .app-sidebar.collapsed {
      width: 60px;
    }

    .sidebar-nav {
      flex: 1;
      padding: 1rem 0;
    }

    :host ::ng-deep .p-panelmenu {
      .p-panelmenu-header-link,
      .p-menuitem-link {
        padding: 0.75rem 1rem;
        border-radius: 0;
      }

      .p-panelmenu-header-link:focus,
      .p-menuitem-link:focus {
        box-shadow: none;
      }

      .p-panelmenu-header-link {
        font-weight: 500;
      }
    }

    .collapsed-menu {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .collapsed-menu-item {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 48px;
      color: #6b7280;
      text-decoration: none;
      transition: all 0.2s;
    }

    .collapsed-menu-item:hover {
      background-color: #f3f4f6;
      color: #4f46e5;
    }

    .collapsed-menu-item.active {
      color: #4f46e5;
      background-color: #eef2ff;
    }

    .collapsed-menu-item i {
      font-size: 1.25rem;
    }

    .sidebar-footer {
      padding: 1rem;
      border-top: 1px solid #e5e7eb;
    }

    .version-info {
      text-align: center;
      font-size: 0.75rem;
      color: #9ca3af;
    }

    @media (max-width: 768px) {
      .app-sidebar {
        transform: translateX(-100%);
      }

      .app-sidebar.collapsed {
        transform: translateX(-100%);
      }
    }
  `],
})
export class SidebarComponent {
  collapsed = input<boolean>(false);

  private expandedItems = signal<Set<string>>(new Set());

  menuItems = computed<MenuItem[]>(() => {
    const items: MenuItem[] = [
      {
        label: 'Dashboard',
        icon: 'pi pi-home',
        routerLink: '/dashboard',
      },
      {
        label: 'Screen Builder',
        icon: 'pi pi-desktop',
        expanded: this.expandedItems().has('builder'),
        items: [
          {
            label: 'All Screens',
            icon: 'pi pi-list',
            routerLink: '/builder',
          },
          {
            label: 'New Screen',
            icon: 'pi pi-plus',
            routerLink: '/builder/new',
          },
        ],
      },
      {
        label: 'CRUD Generator',
        icon: 'pi pi-database',
        routerLink: '/crud-generator',
      },
      {
        label: 'Orders',
        icon: 'pi pi-shopping-cart',
        routerLink: '/screen/orders-list',
        visible: this.permissionService.canView('Orders'),
      },
      {
        label: 'Products',
        icon: 'pi pi-box',
        routerLink: '/screen/products-list',
        visible: this.permissionService.canView('Products'),
      },
      {
        label: 'Customers',
        icon: 'pi pi-users',
        routerLink: '/screen/customers',
        visible: this.permissionService.canView('Customers'),
      },
      {
        label: 'Reports',
        icon: 'pi pi-chart-bar',
        routerLink: '/reports',
        visible: this.permissionService.canView('Reports'),
      },
    ];

    // Admin section
    if (this.authService.isAdmin()) {
      items.push({
        separator: true,
      });
      items.push({
        label: 'Administration',
        icon: 'pi pi-cog',
        expanded: this.expandedItems().has('admin'),
        items: [
          {
            label: 'Screens',
            icon: 'pi pi-desktop',
            routerLink: '/admin/screens',
          },
          {
            label: 'Users',
            icon: 'pi pi-users',
            routerLink: '/admin/users',
          },
          {
            label: 'Roles',
            icon: 'pi pi-shield',
            routerLink: '/admin/roles',
          },
          {
            label: 'Permissions',
            icon: 'pi pi-lock',
            routerLink: '/admin/permissions',
          },
          {
            label: 'Modules',
            icon: 'pi pi-th-large',
            routerLink: '/admin/modules',
          },
          {
            label: 'Lookups',
            icon: 'pi pi-list',
            routerLink: '/admin/lookups',
          },
        ],
      });
    }

    return items;
  });

  constructor(
    private authService: AuthService,
    private permissionService: PermissionService
  ) {}
}
