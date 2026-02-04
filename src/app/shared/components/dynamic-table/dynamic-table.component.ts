import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
  signal,
  computed,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG Components
import { TableModule, Table } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { CrudColumnConfig, PaginationConfig, SortingConfig, FilteringConfig, CrudAction } from '../../../models';
import { MockDataService } from '../../../core/services/mock-data.service';
import { LookupService } from '../../../core/services/lookup.service';
import {
  FormatCurrencyPipe,
  FormatDatePipe,
  FormatNumberPipe,
} from '../../pipes/format.pipe';
import { StatusBadgePipe, BoolLabelPipe } from '../../pipes/lookup.pipe';

export interface TableColumn {
  field: string;
  header: string;
  type?: 'string' | 'number' | 'date' | 'datetime' | 'boolean' | 'lookup' | 'image' | 'link' | 'currency';
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  format?: string;
  lookupName?: string;
  template?: string;
  frozen?: boolean;
  alignFrozen?: 'left' | 'right';
}

export interface TableAction {
  id: string;
  label: string;
  icon?: string;
  severity?: 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger';
  visible?: (row: unknown) => boolean;
}

@Component({
  selector: 'app-dynamic-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    TagModule,
    TooltipModule,
    ConfirmDialogModule,
    IconFieldModule,
    InputIconModule,
    FormatCurrencyPipe,
    FormatDatePipe,
    FormatNumberPipe,
    StatusBadgePipe,
    BoolLabelPipe,
  ],
  providers: [ConfirmationService, MessageService],
  template: `
    <div class="dynamic-table-container">
      <!-- Toolbar -->
      @if (showToolbar()) {
        <div class="table-toolbar">
          <div class="toolbar-left">
            @if (showGlobalFilter()) {
              <p-iconfield>
                <p-inputicon styleClass="pi pi-search"></p-inputicon>
                <input
                  pInputText
                  type="text"
                  [placeholder]="'Search...'"
                  (input)="onGlobalFilter($event)"
                  class="global-search"
                />
              </p-iconfield>
            }
          </div>
          <div class="toolbar-right">
            @if (showAddButton()) {
              <p-button
                icon="pi pi-plus"
                label="Add"
                (onClick)="onAdd()"
              ></p-button>
            }
            @if (showExportButton()) {
              <p-button
                icon="pi pi-download"
                label="Export"
                severity="secondary"
                [outlined]="true"
                (onClick)="onExport()"
              ></p-button>
            }
            @if (showRefreshButton()) {
              <p-button
                icon="pi pi-refresh"
                severity="secondary"
                [outlined]="true"
                [rounded]="true"
                (onClick)="onRefresh()"
                pTooltip="Refresh"
              ></p-button>
            }
          </div>
        </div>
      }

      <!-- Table -->
      <p-table
        #dt
        [value]="data()"
        [columns]="columns()"
        [paginator]="pagination()?.enabled ?? true"
        [rows]="pagination()?.defaultPageSize ?? 10"
        [rowsPerPageOptions]="pagination()?.pageSizeOptions ?? [10, 25, 50, 100]"
        [showCurrentPageReport]="true"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
        [loading]="loading()"
        [lazy]="lazy()"
        (onLazyLoad)="onLazyLoad($event)"
        [totalRecords]="totalRecords()"
        [sortField]="sorting()?.defaultSortField"
        [sortOrder]="sorting()?.defaultSortOrder === 'desc' ? -1 : 1"
        [selectionMode]="selectionMode()"
        [(selection)]="selectedRows"
        (selectionChange)="onSelectionChange($event)"
        [scrollable]="scrollable()"
        [scrollHeight]="scrollHeight()"
        [globalFilterFields]="globalFilterFields()"
        [styleClass]="styleClass()"
        [rowHover]="true"
        [resizableColumns]="true"
        [reorderableColumns]="true"
      >
        <!-- Header -->
        <ng-template pTemplate="header">
          <tr>
            @if (selectionMode() === 'multiple') {
              <th style="width: 3rem">
                <p-tableHeaderCheckbox></p-tableHeaderCheckbox>
              </th>
            }
            @for (col of columns(); track col.field) {
              <th
                [pSortableColumn]="col.sortable !== false ? col.field : null"
                [style.width]="col.width"
                [pFrozenColumn]="col.frozen"
                [alignFrozen]="col.alignFrozen"
              >
                {{ col.header }}
                @if (col.sortable !== false) {
                  <p-sortIcon [field]="col.field"></p-sortIcon>
                }
              </th>
            }
            @if (showActions()) {
              <th style="width: 150px; text-align: center">Actions</th>
            }
          </tr>
          @if (showColumnFilters()) {
            <tr>
              @if (selectionMode() === 'multiple') {
                <th></th>
              }
              @for (col of columns(); track col.field) {
                <th>
                  @if (col.filterable !== false) {
                    @switch (col.type) {
                      @case ('lookup') {
                        <p-dropdown
                          [options]="getColumnFilterOptions(col)"
                          [placeholder]="'All'"
                          [showClear]="true"
                          (onChange)="onColumnFilter($event.value, col.field)"
                          styleClass="p-column-filter"
                        ></p-dropdown>
                      }
                      @case ('boolean') {
                        <p-dropdown
                          [options]="booleanFilterOptions"
                          [placeholder]="'All'"
                          [showClear]="true"
                          (onChange)="onColumnFilter($event.value, col.field)"
                          styleClass="p-column-filter"
                        ></p-dropdown>
                      }
                      @default {
                        <input
                          pInputText
                          type="text"
                          (input)="onColumnFilterInput($event, col.field)"
                          [placeholder]="'Filter'"
                          class="p-column-filter"
                        />
                      }
                    }
                  }
                </th>
              }
              @if (showActions()) {
                <th></th>
              }
            </tr>
          }
        </ng-template>

        <!-- Body -->
        <ng-template pTemplate="body" let-row let-rowIndex="rowIndex">
          <tr>
            @if (selectionMode() === 'multiple') {
              <td>
                <p-tableCheckbox [value]="row"></p-tableCheckbox>
              </td>
            }
            @for (col of columns(); track col.field) {
              <td [pFrozenColumn]="col.frozen" [alignFrozen]="col.alignFrozen">
                @switch (col.type) {
                  @case ('currency') {
                    {{ row[col.field] | formatCurrency }}
                  }
                  @case ('number') {
                    {{ row[col.field] | formatNumber }}
                  }
                  @case ('date') {
                    {{ row[col.field] | formatDate }}
                  }
                  @case ('datetime') {
                    {{ row[col.field] | formatDate:'medium' }}
                  }
                  @case ('boolean') {
                    <p-tag
                      [value]="row[col.field] ? 'Yes' : 'No'"
                      [severity]="row[col.field] ? 'success' : 'secondary'"
                    ></p-tag>
                  }
                  @case ('lookup') {
                    @if (col.field === 'status') {
                      <p-tag
                        [value]="(row[col.field] | statusBadge).label"
                        [severity]="(row[col.field] | statusBadge).severity"
                      ></p-tag>
                    } @else {
                      {{ row[col.field] }}
                    }
                  }
                  @case ('image') {
                    <img [src]="row[col.field]" [alt]="col.header" class="table-image" />
                  }
                  @case ('link') {
                    <a [href]="row[col.field]" target="_blank">{{ row[col.field] }}</a>
                  }
                  @default {
                    {{ row[col.field] }}
                  }
                }
              </td>
            }
            @if (showActions()) {
              <td class="action-cell">
                @for (action of rowActions(); track action.id) {
                  @if (!action.visible || action.visible(row)) {
                    <p-button
                      [icon]="action.icon || 'pi pi-ellipsis-h'"
                      [severity]="action.severity || 'secondary'"
                      [text]="true"
                      [rounded]="true"
                      [pTooltip]="action.label"
                      (onClick)="onRowAction(action.id, row)"
                    ></p-button>
                  }
                }
              </td>
            }
          </tr>
        </ng-template>

        <!-- Empty state -->
        <ng-template pTemplate="emptymessage">
          <tr>
            <td [attr.colspan]="totalColumns()" class="empty-message">
              <div class="empty-state">
                <i class="pi pi-inbox"></i>
                <p>No records found</p>
              </div>
            </td>
          </tr>
        </ng-template>

        <!-- Loading -->
        <ng-template pTemplate="loadingbody">
          <tr>
            <td [attr.colspan]="totalColumns()">
              <div class="loading-state">
                <i class="pi pi-spin pi-spinner"></i>
                <span>Loading...</span>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>

      <!-- Bulk Actions -->
      @if (selectedRows.length > 0 && showBulkActions()) {
        <div class="bulk-actions">
          <span>{{ selectedRows.length }} selected</span>
          <p-button
            icon="pi pi-trash"
            label="Delete Selected"
            severity="danger"
            [outlined]="true"
            (onClick)="onBulkDelete()"
          ></p-button>
        </div>
      }
    </div>

    <p-confirmdialog></p-confirmdialog>
  `,
  styles: [`
    .dynamic-table-container {
      width: 100%;
    }

    .table-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      gap: 1rem;
    }

    .toolbar-left {
      display: flex;
      gap: 0.5rem;
    }

    .toolbar-right {
      display: flex;
      gap: 0.5rem;
    }

    .global-search {
      min-width: 250px;
    }

    :host ::ng-deep .p-column-filter {
      width: 100%;
    }

    .action-cell {
      text-align: center;
      white-space: nowrap;
    }

    .table-image {
      width: 40px;
      height: 40px;
      object-fit: cover;
      border-radius: 4px;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      color: #9ca3af;
    }

    .empty-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 2rem;
      color: #6b7280;
    }

    .bulk-actions {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem 1rem;
      background: #f3f4f6;
      border-radius: 0.5rem;
      margin-top: 1rem;
    }

    .empty-message {
      text-align: center;
    }
  `],
})
export class DynamicTableComponent implements OnInit, OnChanges {
  @ViewChild('dt') table!: Table;

  @Input() columns = signal<TableColumn[]>([]);
  @Input() data = signal<unknown[]>([]);
  @Input() loading = signal(false);
  @Input() totalRecords = signal(0);
  @Input() lazy = signal(false);
  @Input() pagination = signal<PaginationConfig | null>(null);
  @Input() sorting = signal<SortingConfig | null>(null);
  @Input() filtering = signal<FilteringConfig | null>(null);
  @Input() selectionMode = signal<'single' | 'multiple' | null>(null);
  @Input() rowActions = signal<TableAction[]>([
    { id: 'view', label: 'View', icon: 'pi pi-eye' },
    { id: 'edit', label: 'Edit', icon: 'pi pi-pencil' },
    { id: 'delete', label: 'Delete', icon: 'pi pi-trash', severity: 'danger' },
  ]);
  @Input() scrollable = signal(false);
  @Input() scrollHeight = signal('400px');
  @Input() styleClass = signal('');

  // Feature toggles
  @Input() showToolbar = signal(true);
  @Input() showGlobalFilter = signal(true);
  @Input() showColumnFilters = signal(true);
  @Input() showAddButton = signal(true);
  @Input() showExportButton = signal(true);
  @Input() showRefreshButton = signal(true);
  @Input() showActions = signal(true);
  @Input() showBulkActions = signal(true);

  @Output() lazyLoad = new EventEmitter<{
    first: number;
    rows: number;
    sortField?: string;
    sortOrder?: number;
    filters?: Record<string, unknown>;
  }>();
  @Output() rowSelect = new EventEmitter<unknown>();
  @Output() rowUnselect = new EventEmitter<unknown>();
  @Output() selectionChange = new EventEmitter<unknown[]>();
  @Output() rowActionClick = new EventEmitter<{ action: string; row: unknown }>();
  @Output() addClick = new EventEmitter<void>();
  @Output() exportClick = new EventEmitter<void>();
  @Output() refreshClick = new EventEmitter<void>();
  @Output() bulkDelete = new EventEmitter<unknown[]>();

  selectedRows: unknown[] = [];

  booleanFilterOptions = [
    { label: 'Yes', value: true },
    { label: 'No', value: false },
  ];

  globalFilterFields = computed(() => this.columns().map((c) => c.field));

  totalColumns = computed(() => {
    let count = this.columns().length;
    if (this.selectionMode() === 'multiple') count++;
    if (this.showActions()) count++;
    return count;
  });

  constructor(
    private confirmationService: ConfirmationService,
    private lookupService: LookupService
  ) {}

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {}

  onGlobalFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.table.filterGlobal(value, 'contains');
  }

  onColumnFilter(value: unknown, field: string): void {
    this.table.filter(value, field, 'equals');
  }

  onColumnFilterInput(event: Event, field: string): void {
    const value = (event.target as HTMLInputElement).value;
    this.table.filter(value, field, 'contains');
  }

  onLazyLoad(event: { first?: number; rows?: number; sortField?: string; sortOrder?: number; filters?: Record<string, unknown>}): void {
    this.lazyLoad.emit({
      first: event.first ?? 0,
      rows: event.rows ?? 10,
      sortField: event.sortField,
      sortOrder: event.sortOrder,
      filters: event.filters,
    });
  }

  onSelectionChange(selection: unknown[]): void {
    this.selectionChange.emit(selection);
  }

  onRowAction(action: string, row: unknown): void {
    if (action === 'delete') {
      this.confirmationService.confirm({
        message: 'Are you sure you want to delete this record?',
        header: 'Confirm Delete',
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
          this.rowActionClick.emit({ action, row });
        },
      });
    } else {
      this.rowActionClick.emit({ action, row });
    }
  }

  onAdd(): void {
    this.addClick.emit();
  }

  onExport(): void {
    this.exportClick.emit();
    // Default CSV export
    this.table.exportCSV();
  }

  onRefresh(): void {
    this.refreshClick.emit();
  }

  onBulkDelete(): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete ${this.selectedRows.length} records?`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.bulkDelete.emit(this.selectedRows);
        this.selectedRows = [];
      },
    });
  }

  getColumnFilterOptions(col: TableColumn): unknown[] {
    if (col.lookupName) {
      // Would load from lookup service
      return [];
    }
    // Get unique values from data
    const values = new Set<unknown>();
    this.data().forEach((row: Record<string, unknown>) => {
      if (row[col.field] !== null && row[col.field] !== undefined) {
        values.add(row[col.field]);
      }
    });
    return Array.from(values).map((v) => ({ label: String(v), value: v }));
  }

  // Public API
  clearSelection(): void {
    this.selectedRows = [];
  }

  clearFilters(): void {
    this.table.clear();
  }

  exportCSV(): void {
    this.table.exportCSV();
  }
}
