import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { StepperModule } from 'primeng/stepper';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { FloatLabelModule } from 'primeng/floatlabel';

import { TableSchema, ColumnSchema, CrudColumnConfig, Module } from '../../../models';
import { SchemaService } from '../../../core/services/schema.service';
import { MetadataService } from '../../../core/services/metadata.service';

@Component({
  selector: 'app-crud-generator',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    StepperModule,
    ButtonModule,
    DropdownModule,
    InputTextModule,
    CheckboxModule,
    TableModule,
    ToastModule,
    FloatLabelModule,
  ],
  providers: [MessageService],
  template: `
    <div class="crud-generator">
      <p-card>
        <ng-template pTemplate="header">
          <div class="card-header">
            <h2>CRUD Generator</h2>
            <p>Auto-generate a complete CRUD screen from a database table</p>
          </div>
        </ng-template>

        <p-stepper [(value)]="activeStep">
          <!-- Step 1: Select Table -->
          <p-step-item [value]="1">
            <ng-template pTemplate="content" let-activateCallback="activateCallback" let-value="value">
              <div class="step-content">
                <h3>Select Table</h3>
                <p class="step-description">Choose a database table or view to generate the CRUD screen from.</p>

                <div class="form-grid">
                  <div class="form-field">
                    <p-floatlabel>
                      <p-dropdown
                        inputId="table"
                        [options]="tables()"
                        [(ngModel)]="selectedTable"
                        (onChange)="onTableSelect($event.value)"
                        [filter]="true"
                        placeholder="Select a table"
                        styleClass="w-full"
                      ></p-dropdown>
                      <label for="table">Table / View</label>
                    </p-floatlabel>
                  </div>
                </div>

                @if (tableSchema()) {
                  <div class="schema-preview">
                    <h4>Table Schema</h4>
                    <p-table [value]="tableSchema()!.columns" [scrollable]="true" scrollHeight="250px">
                      <ng-template pTemplate="header">
                        <tr>
                          <th>Column</th>
                          <th>Type</th>
                          <th>Nullable</th>
                          <th>Key</th>
                        </tr>
                      </ng-template>
                      <ng-template pTemplate="body" let-col>
                        <tr>
                          <td>{{ col.name }}</td>
                          <td><code>{{ col.dbType }}</code></td>
                          <td>{{ col.nullable ? 'Yes' : 'No' }}</td>
                          <td>
                            @if (col.isPrimaryKey) { <span class="badge pk">PK</span> }
                            @if (col.isForeignKey) { <span class="badge fk">FK</span> }
                          </td>
                        </tr>
                      </ng-template>
                    </p-table>
                  </div>
                }

                <div class="step-actions">
                  <p-button
                    label="Next"
                    icon="pi pi-arrow-right"
                    iconPos="right"
                    [disabled]="!selectedTable"
                    (onClick)="activateCallback(2)"
                  ></p-button>
                </div>
              </div>
            </ng-template>
          </p-step-item>

          <!-- Step 2: Configure Columns -->
          <p-step-item [value]="2">
            <ng-template pTemplate="content" let-activateCallback="activateCallback" let-value="value">
              <div class="step-content">
                <h3>Configure Columns</h3>
                <p class="step-description">Select which columns to display and configure their properties.</p>

                <p-table [value]="columnConfigs()" [scrollable]="true" scrollHeight="350px">
                  <ng-template pTemplate="header">
                    <tr>
                      <th style="width: 50px">Show</th>
                      <th>Column</th>
                      <th>Header</th>
                      <th>Type</th>
                      <th style="width: 80px">Sortable</th>
                      <th style="width: 80px">Filter</th>
                      <th style="width: 80px">Editable</th>
                    </tr>
                  </ng-template>
                  <ng-template pTemplate="body" let-col let-i="rowIndex">
                    <tr>
                      <td>
                        <p-checkbox
                          [(ngModel)]="col.visible"
                          [binary]="true"
                        ></p-checkbox>
                      </td>
                      <td>{{ col.field }}</td>
                      <td>
                        <input
                          pInputText
                          [(ngModel)]="col.header"
                          class="w-full"
                        />
                      </td>
                      <td>
                        <p-dropdown
                          [options]="columnTypes"
                          [(ngModel)]="col.type"
                          styleClass="w-full"
                        ></p-dropdown>
                      </td>
                      <td>
                        <p-checkbox
                          [(ngModel)]="col.sortable"
                          [binary]="true"
                        ></p-checkbox>
                      </td>
                      <td>
                        <p-checkbox
                          [(ngModel)]="col.filterable"
                          [binary]="true"
                        ></p-checkbox>
                      </td>
                      <td>
                        <p-checkbox
                          [(ngModel)]="col.editable"
                          [binary]="true"
                          [disabled]="isPrimaryKey(col.field)"
                        ></p-checkbox>
                      </td>
                    </tr>
                  </ng-template>
                </p-table>

                <div class="step-actions">
                  <p-button
                    label="Back"
                    icon="pi pi-arrow-left"
                    severity="secondary"
                    [outlined]="true"
                    (onClick)="activateCallback(1)"
                  ></p-button>
                  <p-button
                    label="Next"
                    icon="pi pi-arrow-right"
                    iconPos="right"
                    (onClick)="activateCallback(3)"
                  ></p-button>
                </div>
              </div>
            </ng-template>
          </p-step-item>

          <!-- Step 3: Screen Settings -->
          <p-step-item [value]="3">
            <ng-template pTemplate="content" let-activateCallback="activateCallback" let-value="value">
              <div class="step-content">
                <h3>Screen Settings</h3>
                <p class="step-description">Configure screen name, module, and CRUD operations.</p>

                <div class="form-grid">
                  <div class="form-field">
                    <p-floatlabel>
                      <input
                        pInputText
                        id="screenName"
                        [(ngModel)]="screenName"
                        class="w-full"
                      />
                      <label for="screenName">Screen Name</label>
                    </p-floatlabel>
                  </div>

                  <div class="form-field">
                    <p-floatlabel>
                      <input
                        pInputText
                        id="screenSlug"
                        [(ngModel)]="screenSlug"
                        class="w-full"
                      />
                      <label for="screenSlug">URL Slug</label>
                    </p-floatlabel>
                  </div>

                  <div class="form-field">
                    <p-floatlabel>
                      <p-dropdown
                        inputId="module"
                        [options]="modules()"
                        [(ngModel)]="selectedModule"
                        optionLabel="name"
                        optionValue="id"
                        placeholder="Select module"
                        styleClass="w-full"
                      ></p-dropdown>
                      <label for="module">Module</label>
                    </p-floatlabel>
                  </div>
                </div>

                <h4>CRUD Operations</h4>
                <div class="checkbox-grid">
                  <div class="checkbox-item">
                    <p-checkbox
                      [(ngModel)]="allowCreate"
                      [binary]="true"
                      inputId="allowCreate"
                    ></p-checkbox>
                    <label for="allowCreate">Allow Create</label>
                  </div>
                  <div class="checkbox-item">
                    <p-checkbox
                      [(ngModel)]="allowEdit"
                      [binary]="true"
                      inputId="allowEdit"
                    ></p-checkbox>
                    <label for="allowEdit">Allow Edit</label>
                  </div>
                  <div class="checkbox-item">
                    <p-checkbox
                      [(ngModel)]="allowDelete"
                      [binary]="true"
                      inputId="allowDelete"
                    ></p-checkbox>
                    <label for="allowDelete">Allow Delete</label>
                  </div>
                  <div class="checkbox-item">
                    <p-checkbox
                      [(ngModel)]="allowExport"
                      [binary]="true"
                      inputId="allowExport"
                    ></p-checkbox>
                    <label for="allowExport">Allow Export</label>
                  </div>
                </div>

                <h4>Pagination</h4>
                <div class="form-grid">
                  <div class="form-field">
                    <p-floatlabel>
                      <p-dropdown
                        inputId="pageSize"
                        [options]="pageSizeOptions"
                        [(ngModel)]="defaultPageSize"
                        styleClass="w-full"
                      ></p-dropdown>
                      <label for="pageSize">Default Page Size</label>
                    </p-floatlabel>
                  </div>
                </div>

                <div class="step-actions">
                  <p-button
                    label="Back"
                    icon="pi pi-arrow-left"
                    severity="secondary"
                    [outlined]="true"
                    (onClick)="activateCallback(2)"
                  ></p-button>
                  <p-button
                    label="Generate Screen"
                    icon="pi pi-check"
                    [loading]="generating()"
                    (onClick)="generateScreen()"
                  ></p-button>
                </div>
              </div>
            </ng-template>
          </p-step-item>
        </p-stepper>
      </p-card>
    </div>

    <p-toast></p-toast>
  `,
  styles: [`
    .crud-generator {
      padding: 1.5rem;
      max-width: 1000px;
      margin: 0 auto;
    }

    .card-header {
      padding: 1.5rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .card-header h2 {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      color: #1e293b;
    }

    .card-header p {
      margin: 0;
      color: #64748b;
    }

    .step-content {
      padding: 1.5rem;
    }

    .step-content h3 {
      margin: 0 0 0.5rem 0;
      color: #1e293b;
    }

    .step-description {
      margin: 0 0 1.5rem 0;
      color: #64748b;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
    }

    .schema-preview {
      margin-top: 1.5rem;
    }

    .schema-preview h4 {
      margin: 0 0 0.75rem 0;
      color: #475569;
    }

    .badge {
      display: inline-block;
      padding: 0.125rem 0.375rem;
      border-radius: 0.25rem;
      font-size: 0.625rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .badge.pk {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .badge.fk {
      background: #fef3c7;
      color: #b45309;
    }

    .checkbox-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .step-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e2e8f0;
    }

    .w-full {
      width: 100%;
    }

    h4 {
      margin: 1.5rem 0 1rem 0;
      color: #475569;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
  `],
})
export class CrudGeneratorComponent implements OnInit {
  activeStep = 1;

  // Step 1: Table selection
  tables = signal<{ label: string; value: string }[]>([]);
  selectedTable = '';
  tableSchema = signal<TableSchema | null>(null);

  // Step 2: Column configuration
  columnConfigs = signal<CrudColumnConfig[]>([]);
  columnTypes = [
    { label: 'String', value: 'string' },
    { label: 'Number', value: 'number' },
    { label: 'Date', value: 'date' },
    { label: 'DateTime', value: 'datetime' },
    { label: 'Boolean', value: 'boolean' },
    { label: 'Lookup', value: 'lookup' },
    { label: 'Image', value: 'image' },
    { label: 'Link', value: 'link' },
  ];

  // Step 3: Screen settings
  modules = signal<Module[]>([]);
  screenName = '';
  screenSlug = '';
  selectedModule = '';
  allowCreate = true;
  allowEdit = true;
  allowDelete = true;
  allowExport = true;
  defaultPageSize = 10;
  pageSizeOptions = [
    { label: '10', value: 10 },
    { label: '25', value: 25 },
    { label: '50', value: 50 },
    { label: '100', value: 100 },
  ];

  generating = signal(false);

  constructor(
    private router: Router,
    private schemaService: SchemaService,
    private metadataService: MetadataService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadTables();
    this.loadModules();
  }

  loadTables(): void {
    this.schemaService.getTables().subscribe((tables) => {
      this.tables.set(tables.map((t) => ({ label: t, value: t })));
    });
  }

  loadModules(): void {
    this.metadataService.getModules().subscribe((modules) => {
      this.modules.set(modules);
      if (modules.length > 0) {
        this.selectedModule = modules[0].id;
      }
    });
  }

  onTableSelect(tableName: string): void {
    this.schemaService.getTableSchema(tableName).subscribe((schema) => {
      if (schema) {
        this.tableSchema.set(schema);
        this.screenName = this.formatTableName(tableName);
        this.screenSlug = tableName.toLowerCase().replace(/_/g, '-');

        // Generate column configs from schema
        const configs: CrudColumnConfig[] = schema.columns.map((col) => ({
          field: col.name,
          header: this.formatColumnName(col.name),
          type: this.inferColumnType(col),
          visible: !col.isPrimaryKey || col.name === 'id',
          sortable: true,
          filterable: !col.isPrimaryKey,
          editable: !col.isPrimaryKey && !col.isComputed && !col.isIdentity,
        }));

        this.columnConfigs.set(configs);
      }
    });
  }

  formatTableName(name: string): string {
    return name
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  formatColumnName(name: string): string {
    return name
      .replace(/([A-Z])/g, ' $1')
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
  }

  inferColumnType(col: ColumnSchema): CrudColumnConfig['type'] {
    if (col.isForeignKey) return 'lookup';
    if (col.name.toLowerCase().includes('email')) return 'string';
    if (col.name.toLowerCase().includes('image') || col.name.toLowerCase().includes('avatar')) return 'image';
    if (col.name.toLowerCase().includes('url') || col.name.toLowerCase().includes('link')) return 'link';

    switch (col.type) {
      case 'number':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'date':
        return col.dbType.includes('TIME') ? 'datetime' : 'date';
      default:
        return 'string';
    }
  }

  isPrimaryKey(field: string): boolean {
    return this.tableSchema()?.primaryKey === field;
  }

  generateScreen(): void {
    this.generating.set(true);

    const schema = this.tableSchema();
    if (!schema) {
      this.generating.set(false);
      return;
    }

    const screen = {
      name: this.screenName,
      slug: this.screenSlug,
      type: 'generic-crud' as const,
      moduleId: this.selectedModule,
      description: `CRUD screen for ${this.selectedTable}`,
      icon: 'pi pi-table',
      dataSource: {
        type: 'table' as const,
        tableName: this.selectedTable,
        primaryKey: schema.primaryKey,
        columns: this.columnConfigs(),
        pagination: {
          enabled: true,
          defaultPageSize: this.defaultPageSize,
          pageSizeOptions: [10, 25, 50, 100],
          showPageSizeSelector: true,
        },
        sorting: {
          enabled: true,
          multiSort: false,
        },
        filtering: {
          enabled: true,
          globalSearch: true,
          columnFilters: true,
          advancedFilters: false,
        },
        allowCreate: this.allowCreate,
        allowEdit: this.allowEdit,
        allowDelete: this.allowDelete,
        allowExport: this.allowExport,
      },
      layout: {
        root: {
          id: 'root',
          type: 'container' as const,
          name: 'Root Container',
          props: {},
          bindings: [],
          validations: [],
          visibility: { type: 'always' as const },
          styles: {},
          events: [],
          children: [],
        },
      },
      styles: {},
      permissions: {
        viewRoles: [],
        componentPermissions: {},
        actionPermissions: {
          create: ['Admin', 'Manager'],
          edit: ['Admin', 'Manager'],
          delete: ['Admin'],
          export: ['Admin', 'Manager'],
        },
      },
      rules: [],
      createdBy: 'current-user',
      isPublished: false,
    };

    this.metadataService.createScreen(screen).subscribe({
      next: (created) => {
        this.generating.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Screen generated successfully',
        });
        this.router.navigate(['/screen', created.slug]);
      },
      error: () => {
        this.generating.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to generate screen',
        });
      },
    });
  }
}
