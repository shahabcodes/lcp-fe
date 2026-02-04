import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, ButtonModule, TagModule],
  template: `
    <div class="admin-page">
      <p-card>
        <ng-template pTemplate="header">
          <div class="card-header">
            <div>
              <h2>Role Management</h2>
              <p>Configure roles and their permissions</p>
            </div>
            <p-button icon="pi pi-plus" label="Add Role"></p-button>
          </div>
        </ng-template>

        <p-table [value]="roles" [paginator]="true" [rows]="10">
          <ng-template pTemplate="header">
            <tr>
              <th>Role Name</th>
              <th>Description</th>
              <th>Type</th>
              <th>Users</th>
              <th>Actions</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-role>
            <tr>
              <td>
                <strong>{{ role.name }}</strong>
              </td>
              <td>{{ role.description }}</td>
              <td>
                <p-tag
                  [value]="role.isSystem ? 'System' : 'Custom'"
                  [severity]="role.isSystem ? 'secondary' : 'info'"
                ></p-tag>
              </td>
              <td>{{ role.userCount }}</td>
              <td>
                <p-button icon="pi pi-pencil" [text]="true" [rounded]="true"></p-button>
                <p-button
                  icon="pi pi-trash"
                  [text]="true"
                  [rounded]="true"
                  severity="danger"
                  [disabled]="role.isSystem"
                ></p-button>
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
  `],
})
export class RolesComponent {
  roles = [
    { name: 'Admin', description: 'Full system access', isSystem: true, userCount: 1 },
    { name: 'Manager', description: 'Manage content and users', isSystem: true, userCount: 1 },
    { name: 'Viewer', description: 'Read-only access', isSystem: true, userCount: 1 },
  ];
}
