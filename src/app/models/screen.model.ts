/**
 * Screen Model Definitions
 * Defines the structure for screen definitions and layouts
 */

import { ComponentNode, ComponentStyles } from './component.model';
import { DataSourceConfig, StoredProcConfig } from './data-source.model';
import { BusinessRule, ScreenPermissions } from './permission.model';

export type ScreenType = 'generic-crud' | 'custom' | 'dashboard' | 'report';

export type ViewportSize = 'mobile' | 'tablet' | 'desktop';

export interface ScreenDefinition {
  id: string;
  name: string;
  slug: string;
  type: ScreenType;
  moduleId: string;
  description?: string;
  icon?: string;

  // For Generic CRUD screens
  dataSource?: CrudDataSource;

  // For Custom Screens
  customConfig?: CustomScreenConfig;

  // Component tree (layout)
  layout: LayoutNode;

  // Styling
  styles: ScreenStyles;

  // Access control
  permissions: ScreenPermissions;

  // Business logic
  rules: BusinessRule[];

  // Metadata
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  version: number;
  isPublished: boolean;
}

export interface CrudDataSource {
  type: 'table' | 'view';
  tableName: string;
  primaryKey: string;
  displayField?: string;
  softDelete?: boolean;
  softDeleteField?: string;

  // Column configuration
  columns: CrudColumnConfig[];

  // Features
  pagination: PaginationConfig;
  sorting: SortingConfig;
  filtering: FilteringConfig;

  // Actions
  allowCreate: boolean;
  allowEdit: boolean;
  allowDelete: boolean;
  allowExport: boolean;
  customActions?: CrudAction[];
}

export interface CrudColumnConfig {
  field: string;
  header: string;
  type:
    | 'string'
    | 'number'
    | 'date'
    | 'datetime'
    | 'boolean'
    | 'lookup'
    | 'image'
    | 'link';
  visible: boolean;
  sortable: boolean;
  filterable: boolean;
  editable: boolean;
  width?: string;
  format?: string;
  lookupConfig?: LookupConfig;
  template?: string;
}

export interface LookupConfig {
  sourceTable: string;
  valueField: string;
  displayField: string;
  filter?: string;
}

export interface PaginationConfig {
  enabled: boolean;
  defaultPageSize: number;
  pageSizeOptions: number[];
  showPageSizeSelector: boolean;
}

export interface SortingConfig {
  enabled: boolean;
  defaultSortField?: string;
  defaultSortOrder?: 'asc' | 'desc';
  multiSort: boolean;
}

export interface FilteringConfig {
  enabled: boolean;
  globalSearch: boolean;
  columnFilters: boolean;
  advancedFilters: boolean;
}

export interface CrudAction {
  id: string;
  label: string;
  icon?: string;
  type: 'row' | 'bulk' | 'global';
  action: 'navigate' | 'api-call' | 'dialog' | 'custom';
  config: Record<string, unknown>;
  permissions?: string[];
}

export interface CustomScreenConfig {
  dataSources: DataSourceConfig[];
  storedProcedures: {
    list?: StoredProcConfig;
    insert?: StoredProcConfig;
    update?: StoredProcConfig;
    delete?: StoredProcConfig;
    custom?: Record<string, StoredProcConfig>;
  };
  variables: ScreenVariable[];
  onLoad?: ScreenAction[];
  onUnload?: ScreenAction[];
}

export interface ScreenVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  defaultValue?: unknown;
  scope: 'local' | 'session' | 'persistent';
}

export interface ScreenAction {
  id: string;
  type:
    | 'api-call'
    | 'set-variable'
    | 'navigate'
    | 'show-message'
    | 'show-dialog'
    | 'refresh-data'
    | 'custom';
  config: Record<string, unknown>;
  condition?: string;
}

export interface LayoutNode {
  root: ComponentNode;
  responsiveOverrides?: {
    [viewport in ViewportSize]?: Partial<ComponentNode>;
  };
}

export interface ScreenStyles {
  backgroundColor?: string;
  padding?: string;
  maxWidth?: string;
  customCss?: string;
  theme?: string;
  responsiveStyles?: {
    [viewport in ViewportSize]?: Partial<ComponentStyles>;
  };
}

export interface ScreenListItem {
  id: string;
  name: string;
  slug: string;
  type: ScreenType;
  moduleId: string;
  moduleName: string;
  description?: string;
  icon?: string;
  isPublished: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface Module {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  order: number;
  isActive: boolean;
  screens: ScreenListItem[];
}

export interface ScreenBuilderState {
  screen: ScreenDefinition | null;
  selectedComponentId: string | null;
  clipboard: ComponentNode | null;
  undoStack: ScreenDefinition[];
  redoStack: ScreenDefinition[];
  isDirty: boolean;
  previewMode: boolean;
  viewport: ViewportSize;
  zoom: number;
}
