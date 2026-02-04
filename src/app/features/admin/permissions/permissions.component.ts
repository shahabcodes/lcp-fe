import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { CheckboxModule } from 'primeng/checkbox';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule, FormsModule, CardModule, TableModule, CheckboxModule, DropdownModule],
  template: `
    <div class="admin-page">
      <p-card>
        <ng-template pTemplate="header">
          <div class="card-header">
            <div>
              <h2>Permission Matrix</h2>
              <p>Configure what each role can access</p>
            </div>
            <p-dropdown
              [options]="roles"
              [(ngModel)]="selectedRole"
              optionLabel="name"
              optionValue="name"
              placeholder="Select Role"
            ></p-dropdown>
          </div>
        </ng-template>

        <p-table [value]="modules">
          <ng-template pTemplate="header">
            <tr>
              <th>Module</th>
              <th style="text-align: center">View</th>
              <th style="text-align: center">Create</th>
              <th style="text-align: center">Update</th>
              <th style="text-align: center">Delete</th>
              <th style="text-align: center">Export</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-module>
            <tr>
              <td>
                <div class="module-info">
                  <i [class]="module.icon"></i>
                  <span>{{ module.name }}</span>
                </div>
              </td>
              <td style="text-align: center">
                <p-checkbox [(ngModel)]="module.permissions.view" [binary]="true"></p-checkbox>
              </td>
              <td style="text-align: center">
                <p-checkbox [(ngModel)]="module.permissions.create" [binary]="true"></p-checkbox>
              </td>
              <td style="text-align: center">
                <p-checkbox [(ngModel)]="module.permissions.update" [binary]="true"></p-checkbox>
              </td>
              <td style="text-align: center">
                <p-checkbox [(ngModel)]="module.permissions.delete" [binary]="true"></p-checkbox>
              </td>
              <td style="text-align: center">
                <p-checkbox [(ngModel)]="module.permissions.export" [binary]="true"></p-checkbox>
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

    .module-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .module-info i {
      font-size: 1.25rem;
      color: #4f46e5;
    }
  `],
})
export class PermissionsComponent {
  roles = [
    { name: 'Admin' },
    { name: 'Manager' },
    { name: 'Viewer' },
  ];
  selectedRole = 'Admin';

  modules = [
    { name: 'Dashboard', icon: 'pi pi-home', permissions: { view: true, create: false, update: false, delete: false, export: false } },
    { name: 'Users', icon: 'pi pi-users', permissions: { view: true, create: true, update: true, delete: true, export: true } },
    { name: 'Roles', icon: 'pi pi-shield', permissions: { view: true, create: true, update: true, delete: true, export: false } },
    { name: 'Orders', icon: 'pi pi-shopping-cart', permissions: { view: true, create: true, update: true, delete: true, export: true } },
    { name: 'Products', icon: 'pi pi-box', permissions: { view: true, create: true, update: true, delete: true, export: true } },
    { name: 'Customers', icon: 'pi pi-users', permissions: { view: true, create: true, update: true, delete: true, export: true } },
    { name: 'Reports', icon: 'pi pi-chart-bar', permissions: { view: true, create: false, update: false, delete: false, export: true } },
  ];
}
