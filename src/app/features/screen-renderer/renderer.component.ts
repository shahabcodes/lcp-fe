import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';

import { ScreenDefinition, CrudColumnConfig } from '../../models';
import { MetadataService } from '../../core/services/metadata.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { PermissionService } from '../../core/auth/permission.service';
import { DynamicComponentComponent } from '../../shared/components/dynamic-component/dynamic-component.component';
import { DynamicTableComponent, TableColumn, TableAction } from '../../shared/components/dynamic-table/dynamic-table.component';
import { DynamicFormComponent } from '../../shared/components/dynamic-form/dynamic-form.component';
import { FormFieldConfig } from '../../models/validation.model';

@Component({
  selector: 'app-renderer',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    DialogModule,
    ToastModule,
    ConfirmDialogModule,
    DynamicComponentComponent,
    DynamicTableComponent,
    DynamicFormComponent,
  ],
  providers: [ConfirmationService, MessageService],
  template: `
    <div class="screen-renderer">
      @if (loading()) {
        <div class="loading-state">
          <i class="pi pi-spin pi-spinner"></i>
          <span>Loading screen...</span>
        </div>
      } @else if (error()) {
        <div class="error-state">
          <i class="pi pi-exclamation-circle"></i>
          <h3>Screen not found</h3>
          <p>{{ error() }}</p>
          <p-button
            label="Go to Dashboard"
            (onClick)="goToDashboard()"
          ></p-button>
        </div>
      } @else if (screen()) {
        @switch (screen()!.type) {
          @case ('generic-crud') {
            <ng-container *ngTemplateOutlet="crudTemplate"></ng-container>
          }
          @case ('dashboard') {
            <ng-container *ngTemplateOutlet="dashboardTemplate"></ng-container>
          }
          @case ('custom') {
            <ng-container *ngTemplateOutlet="customTemplate"></ng-container>
          }
          @default {
            <ng-container *ngTemplateOutlet="customTemplate"></ng-container>
          }
        }
      }
    </div>

    <!-- Generic CRUD Template -->
    <ng-template #crudTemplate>
      @if (screen()?.dataSource) {
        <p-card>
          <ng-template pTemplate="header">
            <div class="screen-header">
              <div class="header-left">
                <h2>{{ screen()!.name }}</h2>
                @if (screen()!.description) {
                  <p>{{ screen()!.description }}</p>
                }
              </div>
            </div>
          </ng-template>

          <app-dynamic-table
            [columns]="tableColumns()"
            [data]="tableData()"
            [loading]="dataLoading()"
            [totalRecords]="totalRecords()"
            [lazy]="lazyLoading()"
            [pagination]="screen()!.dataSource!.pagination"
            [sorting]="screen()!.dataSource!.sorting"
            [filtering]="screen()!.dataSource!.filtering"
            [rowActions]="rowActions()"
            [showAddButton]="canCreate()"
            [showExportButton]="canExport()"
            (lazyLoad)="onLazyLoad($event)"
            (addClick)="onAdd()"
            (rowActionClick)="onRowAction($event)"
            (refreshClick)="loadData()"
            (bulkDelete)="onBulkDelete($event)"
          ></app-dynamic-table>
        </p-card>

        <!-- Edit Dialog -->
        <p-dialog
          [(visible)]="showEditDialog"
          [header]="editMode() === 'create' ? 'Create New' : 'Edit'"
          [style]="{ width: '600px' }"
          [modal]="true"
          [closable]="true"
        >
          <app-dynamic-form
            [fields]="formFields()"
            [data]="editingRecord()"
            [columns]="formColumns()"
            [showActions]="showFormActions()"
            [submitLabel]="submitLabel()"
            [submitting]="saving()"
            (formSubmit)="onFormSubmit($event)"
            (formReset)="onFormReset()"
          ></app-dynamic-form>
        </p-dialog>
      }
    </ng-template>

    <!-- Dashboard Template -->
    <ng-template #dashboardTemplate>
      @if (screen()?.layout?.root) {
        <app-dynamic-component
          [node]="screen()!.layout.root"
          [data]="screenData()"
          [designMode]="false"
          (valueChange)="onValueChange($event)"
          (actionTrigger)="onActionTrigger($event)"
        ></app-dynamic-component>
      }
    </ng-template>

    <!-- Custom Screen Template -->
    <ng-template #customTemplate>
      @if (screen()?.layout?.root) {
        <app-dynamic-component
          [node]="screen()!.layout.root"
          [data]="screenData()"
          [designMode]="false"
          (valueChange)="onValueChange($event)"
          (actionTrigger)="onActionTrigger($event)"
        ></app-dynamic-component>
      }
    </ng-template>

    <p-toast></p-toast>
    <p-confirmDialog></p-confirmDialog>
  `,
  styles: [`
    .screen-renderer {
      padding: 1.5rem;
    }

    .loading-state,
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 400px;
      color: #64748b;
    }

    .loading-state i,
    .error-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .error-state i {
      color: #ef4444;
    }

    .error-state h3 {
      margin: 0 0 0.5rem 0;
      color: #1e293b;
    }

    .error-state p {
      margin: 0 0 1.5rem 0;
    }

    .screen-header {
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
  `],
})
export class RendererComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private metadataService = inject(MetadataService);
  private mockDataService = inject(MockDataService);
  private permissionService = inject(PermissionService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  // Screen state
  screen = signal<ScreenDefinition | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  // Data state
  tableData = signal<unknown[]>([]);
  dataLoading = signal(false);
  totalRecords = signal(0);
  lazyLoading = signal(true);
  screenData = signal<Record<string, unknown>>({});

  // Edit state
  showEditDialog = false;
  editMode = signal<'create' | 'edit'>('create');
  editingRecord = signal<Record<string, unknown>>({});
  saving = signal(false);

  // Computed
  tableColumns = computed<TableColumn[]>(() => {
    const ds = this.screen()?.dataSource;
    if (!ds) return [];

    return ds.columns
      .filter((col) => col.visible)
      .map((col) => ({
        field: col.field,
        header: col.header,
        type: col.type as TableColumn['type'],
        sortable: col.sortable,
        filterable: col.filterable,
        width: col.width,
      }));
  });

  formFields = signal<FormFieldConfig[]>([]);

  formColumns = signal(2);
  showFormActions = signal(true);
  submitLabel = computed(() => this.editMode() === 'create' ? 'Create' : 'Save');

  rowActions = computed<TableAction[]>(() => {
    const actions: TableAction[] = [];

    actions.push({ id: 'view', label: 'View', icon: 'pi pi-eye' });

    if (this.canUpdate()) {
      actions.push({ id: 'edit', label: 'Edit', icon: 'pi pi-pencil' });
    }

    if (this.canDelete()) {
      actions.push({
        id: 'delete',
        label: 'Delete',
        icon: 'pi pi-trash',
        severity: 'danger',
      });
    }

    return actions;
  });

  canCreate = computed(() => {
    const ds = this.screen()?.dataSource;
    if (!ds?.allowCreate) return false;
    const moduleName = this.getModuleName();
    return this.permissionService.canCreate(moduleName);
  });

  canUpdate = computed(() => {
    const ds = this.screen()?.dataSource;
    if (!ds?.allowEdit) return false;
    const moduleName = this.getModuleName();
    return this.permissionService.canUpdate(moduleName);
  });

  canDelete = computed(() => {
    const ds = this.screen()?.dataSource;
    if (!ds?.allowDelete) return false;
    const moduleName = this.getModuleName();
    return this.permissionService.canDelete(moduleName);
  });

  canExport = computed(() => {
    const ds = this.screen()?.dataSource;
    if (!ds?.allowExport) return false;
    const moduleName = this.getModuleName();
    return this.permissionService.canExport(moduleName);
  });

  ngOnInit(): void {
    const screenSlug = this.route.snapshot.paramMap.get('screenSlug');
    if (screenSlug) {
      this.loadScreen(screenSlug);
    } else {
      this.error.set('No screen specified');
      this.loading.set(false);
    }
  }

  private loadScreen(slug: string): void {
    this.loading.set(true);
    this.metadataService.getScreenBySlug(slug).subscribe({
      next: (screen) => {
        if (screen) {
          this.screen.set(screen);
          this.loading.set(false);

          if (screen.type === 'generic-crud' && screen.dataSource) {
            this.buildFormFields(screen.dataSource.columns);
            this.loadData();
          }
        } else {
          this.error.set('Screen not found');
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.error.set('Failed to load screen');
        this.loading.set(false);
      },
    });
  }

  private buildFormFields(columns: CrudColumnConfig[]): void {
    const fields: FormFieldConfig[] = columns
      .filter((col) => col.editable)
      .map((col) => ({
        name: col.field,
        label: col.header,
        type: this.mapColumnTypeToFieldType(col.type),
        validations: [],
        visible: true,
      }));

    this.formFields.set(fields);
  }

  private mapColumnTypeToFieldType(type: CrudColumnConfig['type']): FormFieldConfig['type'] {
    switch (type) {
      case 'number':
        return 'number';
      case 'date':
        return 'date';
      case 'datetime':
        return 'datetime';
      case 'boolean':
        return 'toggle';
      case 'lookup':
        return 'select';
      default:
        return 'text';
    }
  }

  private getModuleName(): string {
    const screen = this.screen();
    if (!screen) return '';

    // Extract module name from screen name or data source
    return screen.dataSource?.tableName
      ? screen.dataSource.tableName.charAt(0).toUpperCase() +
          screen.dataSource.tableName.slice(1)
      : screen.name;
  }

  loadData(): void {
    const ds = this.screen()?.dataSource;
    if (!ds) return;

    this.dataLoading.set(true);

    this.mockDataService
      .list(ds.tableName, {
        pagination: {
          page: 1,
          pageSize: ds.pagination?.defaultPageSize ?? 10,
        },
      })
      .subscribe({
        next: (response) => {
          this.tableData.set(response.data as unknown[]);
          this.totalRecords.set(response.pagination?.totalRecords ?? 0);
          this.dataLoading.set(false);
        },
        error: () => {
          this.dataLoading.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load data',
          });
        },
      });
  }

  onLazyLoad(event: {
    first: number;
    rows: number;
    sortField?: string;
    sortOrder?: number;
  }): void {
    const ds = this.screen()?.dataSource;
    if (!ds) return;

    this.dataLoading.set(true);

    this.mockDataService
      .list(ds.tableName, {
        pagination: {
          page: Math.floor(event.first / event.rows) + 1,
          pageSize: event.rows,
        },
        sort: event.sortField
          ? [
              {
                field: event.sortField,
                direction: event.sortOrder === 1 ? 'asc' : 'desc',
              },
            ]
          : undefined,
      })
      .subscribe({
        next: (response) => {
          this.tableData.set(response.data as unknown[]);
          this.totalRecords.set(response.pagination?.totalRecords ?? 0);
          this.dataLoading.set(false);
        },
        error: () => {
          this.dataLoading.set(false);
        },
      });
  }

  onAdd(): void {
    this.editMode.set('create');
    this.editingRecord.set({});
    this.showEditDialog = true;
  }

  onRowAction(event: { action: string; row: unknown }): void {
    const record = event.row as Record<string, unknown>;

    switch (event.action) {
      case 'view':
        // Could open a read-only view
        break;
      case 'edit':
        this.editMode.set('edit');
        this.editingRecord.set({ ...record });
        this.showEditDialog = true;
        break;
      case 'delete':
        this.deleteRecord(record);
        break;
    }
  }

  onFormSubmit(data: Record<string, unknown>): void {
    const ds = this.screen()?.dataSource;
    if (!ds) return;

    this.saving.set(true);

    if (this.editMode() === 'create') {
      this.mockDataService.create(ds.tableName, data).subscribe({
        next: () => {
          this.saving.set(false);
          this.showEditDialog = false;
          this.loadData();
          this.messageService.add({
            severity: 'success',
            summary: 'Created',
            detail: 'Record created successfully',
          });
        },
        error: () => {
          this.saving.set(false);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to create record',
          });
        },
      });
    } else {
      const id = this.editingRecord()['id'];
      this.mockDataService
        .update(ds.tableName, data, {
          type: 'simple',
          field: ds.primaryKey,
          operator: 'equals',
          value: id,
        })
        .subscribe({
          next: () => {
            this.saving.set(false);
            this.showEditDialog = false;
            this.loadData();
            this.messageService.add({
              severity: 'success',
              summary: 'Updated',
              detail: 'Record updated successfully',
            });
          },
          error: () => {
            this.saving.set(false);
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to update record',
            });
          },
        });
    }
  }

  onFormReset(): void {
    if (this.editMode() === 'edit') {
      // Reset to original values
    } else {
      this.editingRecord.set({});
    }
  }

  deleteRecord(record: Record<string, unknown>): void {
    const ds = this.screen()?.dataSource;
    if (!ds) return;

    this.mockDataService
      .delete(ds.tableName, {
        type: 'simple',
        field: ds.primaryKey,
        operator: 'equals',
        value: record[ds.primaryKey],
      })
      .subscribe({
        next: () => {
          this.loadData();
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: 'Record deleted successfully',
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete record',
          });
        },
      });
  }

  onBulkDelete(records: unknown[]): void {
    const ds = this.screen()?.dataSource;
    if (!ds) return;

    const ids = (records as Record<string, unknown>[]).map(
      (r) => r[ds.primaryKey]
    );

    this.mockDataService
      .delete(ds.tableName, {
        type: 'simple',
        field: ds.primaryKey,
        operator: 'in',
        value: ids,
      })
      .subscribe({
        next: () => {
          this.loadData();
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: `${records.length} records deleted successfully`,
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete records',
          });
        },
      });
  }

  onValueChange(event: { id: string; value: unknown }): void {
    this.screenData.update((data) => ({
      ...data,
      [event.id]: event.value,
    }));
  }

  onActionTrigger(event: { id: string; action: string; event: Event }): void {
    // Handle custom actions
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}
