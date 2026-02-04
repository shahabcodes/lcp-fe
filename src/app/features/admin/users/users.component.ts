import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule],
  template: `
    <div class="admin-page">
      <p-card>
        <ng-template pTemplate="header">
          <div class="card-header">
            <div>
              <h2>User Management</h2>
              <p>Manage platform users and their access</p>
            </div>
            <p-button icon="pi pi-plus" label="Add User"></p-button>
          </div>
        </ng-template>

        <p-table [value]="users" [paginator]="true" [rows]="10">
          <ng-template pTemplate="header">
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-user>
            <tr>
              <td>
                <div class="user-info">
                  <span class="avatar">{{ user.initials }}</span>
                  <span>{{ user.name }}</span>
                </div>
              </td>
              <td>{{ user.email }}</td>
              <td>
                <p-tag [value]="user.role" [severity]="getRoleSeverity(user.role)"></p-tag>
              </td>
              <td>
                <p-tag
                  [value]="user.active ? 'Active' : 'Inactive'"
                  [severity]="user.active ? 'success' : 'secondary'"
                ></p-tag>
              </td>
              <td>
                <p-button icon="pi pi-pencil" [text]="true" [rounded]="true"></p-button>
                <p-button icon="pi pi-trash" [text]="true" [rounded]="true" severity="danger"></p-button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>
  `,
  styles: [`
    .admin-page {
      padding: 1.5rem;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 1.5rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .card-header h2 {
      margin: 0 0 0.25rem 0;
      color: #1e293b;
    }

    .card-header p {
      margin: 0;
      color: #64748b;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .avatar {
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      background: #4f46e5;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 600;
    }
  `],
})
export class UsersComponent {
  users = [
    { initials: 'AU', name: 'Admin User', email: 'admin@example.com', role: 'Admin', active: true },
    { initials: 'MU', name: 'Manager User', email: 'manager@example.com', role: 'Manager', active: true },
    { initials: 'VU', name: 'Viewer User', email: 'viewer@example.com', role: 'Viewer', active: true },
  ];

  getRoleSeverity(role: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    switch (role) {
      case 'Admin':
        return 'danger';
      case 'Manager':
        return 'warn';
      default:
        return 'info';
    }
  }
}
