/**
 * Data Source Model Definitions
 * Defines data binding and API interaction structures
 */

export type DataSourceType = 'table' | 'view' | 'stored-proc' | 'api' | 'static';

export interface DataSourceConfig {
  id: string;
  name: string;
  type: DataSourceType;
  config: TableDataSourceConfig | ApiDataSourceConfig | StaticDataSourceConfig;
  autoLoad: boolean;
  refreshInterval?: number;
  dependencies?: string[];
}

export interface TableDataSourceConfig {
  tableName: string;
  schema?: string;
  primaryKey: string;
  columns?: string[];
  filter?: FilterExpression;
  sort?: SortExpression[];
  pagination?: PaginationRequest;
  joins?: JoinConfig[];
}

export interface ApiDataSourceConfig {
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  queryParams?: Record<string, string>;
  body?: unknown;
  responseMapping?: ResponseMapping;
}

export interface StaticDataSourceConfig {
  data: unknown[];
}

export interface StoredProcConfig {
  name: string;
  parameters: StoredProcParameter[];
  resultMapping?: ResultMapping;
}

export interface StoredProcParameter {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'json';
  direction: 'in' | 'out' | 'inout';
  value?: unknown;
  binding?: string;
  defaultValue?: unknown;
}

export interface ResultMapping {
  dataPath: string;
  totalCountPath?: string;
  messagePath?: string;
  statusPath?: string;
}

export interface ResponseMapping {
  dataPath: string;
  totalCountPath?: string;
  errorPath?: string;
}

export interface FilterExpression {
  type: 'simple' | 'complex';
  field?: string;
  operator?: FilterOperator;
  value?: unknown;
  conditions?: FilterExpression[];
  logicalOperator?: 'and' | 'or';
}

export type FilterOperator =
  | 'equals'
  | 'not-equals'
  | 'greater-than'
  | 'greater-than-or-equal'
  | 'less-than'
  | 'less-than-or-equal'
  | 'contains'
  | 'not-contains'
  | 'starts-with'
  | 'ends-with'
  | 'in'
  | 'not-in'
  | 'between'
  | 'is-null'
  | 'is-not-null';

export interface SortExpression {
  field: string;
  direction: 'asc' | 'desc';
}

export interface PaginationRequest {
  page: number;
  pageSize: number;
}

export interface PaginationResponse {
  page: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
}

export interface JoinConfig {
  type: 'inner' | 'left' | 'right' | 'full';
  table: string;
  alias?: string;
  on: {
    leftField: string;
    rightField: string;
  };
  columns?: string[];
}

export interface DataResponse<T = unknown> {
  success: boolean;
  data: T;
  pagination?: PaginationResponse;
  message?: string;
  errors?: DataError[];
}

export interface DataError {
  field?: string;
  code: string;
  message: string;
}

export interface CrudRequest {
  operation: 'create' | 'read' | 'update' | 'delete' | 'list';
  table: string;
  data?: Record<string, unknown>;
  filter?: FilterExpression;
  sort?: SortExpression[];
  pagination?: PaginationRequest;
  select?: string[];
}

export interface CrudResponse<T = unknown> extends DataResponse<T> {
  affectedRows?: number;
  insertedId?: string | number;
}

export interface LookupData {
  id: string;
  sourceTable: string;
  valueField: string;
  displayField: string;
  filter?: string;
  items: LookupItem[];
  isLoading: boolean;
  lastLoaded?: string;
}

export interface LookupItem {
  value: unknown;
  label: string;
  disabled?: boolean;
  data?: Record<string, unknown>;
}

export interface TableSchema {
  tableName: string;
  schema?: string;
  columns: ColumnSchema[];
  primaryKey: string;
  foreignKeys: ForeignKeySchema[];
  indexes: IndexSchema[];
}

export interface ColumnSchema {
  name: string;
  type: string;
  dbType: string;
  nullable: boolean;
  defaultValue?: unknown;
  maxLength?: number;
  precision?: number;
  scale?: number;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isIdentity: boolean;
  isComputed: boolean;
  references?: ForeignKeyReference;
}

export interface ForeignKeySchema {
  name: string;
  column: string;
  referencedTable: string;
  referencedColumn: string;
  onDelete?: 'cascade' | 'set-null' | 'no-action' | 'restrict';
  onUpdate?: 'cascade' | 'set-null' | 'no-action' | 'restrict';
}

export interface ForeignKeyReference {
  table: string;
  column: string;
}

export interface IndexSchema {
  name: string;
  columns: string[];
  isUnique: boolean;
  isPrimary: boolean;
}

export interface QueryOptions {
  select?: string[];
  filter?: FilterExpression;
  sort?: SortExpression[];
  pagination?: PaginationRequest;
  includes?: string[];
}
