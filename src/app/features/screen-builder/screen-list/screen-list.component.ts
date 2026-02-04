import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { CardModule } from 'primeng/card';

import { ScreenListItem } from '../../../models';
import { MetadataService } from '../../../core/services/metadata.service';
import { RelativeTimePipe } from '../../../shared/pipes/format.pipe';

@Component({
  selector: 'app-screen-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    TagModule,
    ConfirmDialogModule,
    ToastModule,
    IconFieldModule,
    InputIconModule,
    CardModule,
    RelativeTimePipe,
  ],
  providers: [ConfirmationService, MessageService],
  template: `
    <div class="screen-list-container">
      <p-card>
        <ng-template pTemplate="header">
          <div class="card-header">
            <div class="header-left">
              <h2>Screen Builder</h2>
              <p>Design and manage your application screens</p>
            </div>
            <div class="header-right">
              <p-button
                icon="pi pi-plus"
                label="New Screen"
                (onClick)="createScreen()"
              ></p-button>
            </div>
          </div>
        </ng-template>

        <div class="table-toolbar">
          <p-iconfield>
            <p-inputicon styleClass="pi pi-search"></p-inputicon>
            <input
              pInputText
              type="text"
              placeholder="Search screens..."
              (input)="onSearch($event)"
              class="search-input"
            />
          </p-iconfield>
        </div>

        <p-table
          [value]="screens()"
          [loading]="loading()"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[10, 25, 50]"
          [globalFilterFields]="['name', 'slug', 'type', 'moduleName']"
          [tableStyle]="{ 'min-width': '60rem' }"
          #dt
        >
          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="name" style="width: 25%">
                Name
                <p-sortIcon field="name"></p-sortIcon>
              </th>
              <th pSortableColumn="slug" style="width: 15%">
                Slug
                <p-sortIcon field="slug"></p-sortIcon>
              </th>
              <th pSortableColumn="type" style="width: 12%">
                Type
                <p-sortIcon field="type"></p-sortIcon>
              </th>
              <th pSortableColumn="moduleName" style="width: 12%">
                Module
                <p-sortIcon field="moduleName"></p-sortIcon>
              </th>
              <th style="width: 10%">Status</th>
              <th pSortableColumn="updatedAt" style="width: 15%">
                Updated
                <p-sortIcon field="updatedAt"></p-sortIcon>
              </th>
              <th style="width: 11%; text-align: center">Actions</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-screen>
            <tr>
              <td>
                <div class="screen-name">
                  <i [class]="screen.icon || 'pi pi-desktop'" class="screen-icon"></i>
                  <div>
                    <span class="name">{{ screen.name }}</span>
                    @if (screen.description) {
                      <span class="description">{{ screen.description }}</span>
                    }
                  </div>
                </div>
              </td>
              <td>
                <code class="slug">{{ screen.slug }}</code>
              </td>
              <td>
                <p-tag
                  [value]="screen.type"
                  [severity]="getTypeSeverity(screen.type)"
                ></p-tag>
              </td>
              <td>{{ screen.moduleName }}</td>
              <td>
                <p-tag
                  [value]="screen.isPublished ? 'Published' : 'Draft'"
                  [severity]="screen.isPublished ? 'success' : 'warn'"
                ></p-tag>
              </td>
              <td>{{ screen.updatedAt | relativeTime }}</td>
              <td class="actions">
                <p-button
                  icon="pi pi-pencil"
                  [rounded]="true"
                  [text]="true"
                  severity="primary"
                  (onClick)="editScreen(screen)"
                  pTooltip="Edit"
                ></p-button>
                <p-button
                  icon="pi pi-eye"
                  [rounded]="true"
                  [text]="true"
                  severity="secondary"
                  (onClick)="previewScreen(screen)"
                  pTooltip="Preview"
                ></p-button>
                <p-button
                  icon="pi pi-copy"
                  [rounded]="true"
                  [text]="true"
                  severity="secondary"
                  (onClick)="duplicateScreen(screen)"
                  pTooltip="Duplicate"
                ></p-button>
                <p-button
                  icon="pi pi-trash"
                  [rounded]="true"
                  [text]="true"
                  severity="danger"
                  (onClick)="confirmDelete(screen)"
                  pTooltip="Delete"
                ></p-button>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="7">
                <div class="empty-state">
                  <i class="pi pi-desktop"></i>
                  <h3>No screens yet</h3>
                  <p>Create your first screen to get started</p>
                  <p-button
                    icon="pi pi-plus"
                    label="Create Screen"
                    (onClick)="createScreen()"
                  ></p-button>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>

    <p-confirmDialog></p-confirmDialog>
    <p-toast></p-toast>
  `,
  styles: [`
    .screen-list-container {
      padding: 1.5rem;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 1.5rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .header-left h2 {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      color: #1e293b;
    }

    .header-left p {
      margin: 0;
      color: #64748b;
    }

    .table-toolbar {
      padding: 1rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .search-input {
      min-width: 300px;
    }

    .screen-name {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .screen-icon {
      font-size: 1.25rem;
      color: #4f46e5;
    }

    .screen-name .name {
      display: block;
      font-weight: 500;
      color: #1e293b;
    }

    .screen-name .description {
      display: block;
      font-size: 0.75rem;
      color: #94a3b8;
    }

    .slug {
      background: #f1f5f9;
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      color: #475569;
    }

    .actions {
      text-align: center;
      white-space: nowrap;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      color: #94a3b8;
    }

    .empty-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      margin: 0 0 0.5rem 0;
      color: #64748b;
    }

    .empty-state p {
      margin: 0 0 1rem 0;
    }
  `],
})
export class ScreenListComponent implements OnInit {
  screens = signal<ScreenListItem[]>([]);
  loading = signal(true);

  constructor(
    private router: Router,
    private metadataService: MetadataService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadScreens();
  }

  loadScreens(): void {
    this.loading.set(true);
    this.metadataService.getScreens().subscribe({
      next: (screens) => {
        this.screens.set(screens);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load screens',
        });
      },
    });
  }

  onSearch(event: Event): void {
    // Table has built-in global filtering
  }

  getTypeSeverity(type: string): 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger' {
    switch (type) {
      case 'generic-crud':
        return 'info';
      case 'custom':
        return 'primary';
      case 'dashboard':
        return 'success';
      case 'report':
        return 'warn';
      default:
        return 'secondary';
    }
  }

  createScreen(): void {
    this.router.navigate(['/builder/new']);
  }

  editScreen(screen: ScreenListItem): void {
    this.router.navigate(['/builder', screen.id]);
  }

  previewScreen(screen: ScreenListItem): void {
    window.open(`/screen/${screen.slug}`, '_blank');
  }

  duplicateScreen(screen: ScreenListItem): void {
    const newName = `${screen.name} (Copy)`;
    this.metadataService.duplicateScreen(screen.id, newName).subscribe({
      next: () => {
        this.loadScreens();
        this.messageService.add({
          severity: 'success',
          summary: 'Duplicated',
          detail: 'Screen duplicated successfully',
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to duplicate screen',
        });
      },
    });
  }

  confirmDelete(screen: ScreenListItem): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${screen.name}"?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.deleteScreen(screen);
      },
    });
  }

  deleteScreen(screen: ScreenListItem): void {
    this.metadataService.deleteScreen(screen.id).subscribe({
      next: () => {
        this.loadScreens();
        this.messageService.add({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Screen deleted successfully',
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to delete screen',
        });
      },
    });
  }
}
