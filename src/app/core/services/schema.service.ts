import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { TableSchema, ColumnSchema, ForeignKeySchema, IndexSchema } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class SchemaService {
  private readonly schemas: Map<string, TableSchema> = new Map();

  constructor() {
    this.initializeMockSchemas();
  }

  private initializeMockSchemas(): void {
    // Users table schema
    this.schemas.set('users', {
      tableName: 'users',
      primaryKey: 'id',
      columns: [
        { name: 'id', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: true, isForeignKey: false, isIdentity: true, isComputed: false },
        { name: 'username', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 50, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'email', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 100, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'firstName', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 50, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'lastName', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 50, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'role', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 20, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'isActive', type: 'boolean', dbType: 'BIT', nullable: false, defaultValue: true, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'createdAt', type: 'date', dbType: 'DATETIME', nullable: false, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
      ],
      foreignKeys: [],
      indexes: [
        { name: 'PK_users', columns: ['id'], isUnique: true, isPrimary: true },
        { name: 'IX_users_username', columns: ['username'], isUnique: true, isPrimary: false },
        { name: 'IX_users_email', columns: ['email'], isUnique: true, isPrimary: false },
      ],
    });

    // Categories table schema
    this.schemas.set('categories', {
      tableName: 'categories',
      primaryKey: 'id',
      columns: [
        { name: 'id', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: true, isForeignKey: false, isIdentity: true, isComputed: false },
        { name: 'name', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 100, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'description', type: 'string', dbType: 'VARCHAR', nullable: true, maxLength: 500, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'isActive', type: 'boolean', dbType: 'BIT', nullable: false, defaultValue: true, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
      ],
      foreignKeys: [],
      indexes: [
        { name: 'PK_categories', columns: ['id'], isUnique: true, isPrimary: true },
        { name: 'IX_categories_name', columns: ['name'], isUnique: true, isPrimary: false },
      ],
    });

    // Products table schema
    this.schemas.set('products', {
      tableName: 'products',
      primaryKey: 'id',
      columns: [
        { name: 'id', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: true, isForeignKey: false, isIdentity: true, isComputed: false },
        { name: 'name', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 200, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'sku', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 50, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'categoryId', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: false, isForeignKey: true, isIdentity: false, isComputed: false, references: { table: 'categories', column: 'id' } },
        { name: 'category', type: 'string', dbType: 'VARCHAR', nullable: true, maxLength: 100, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: true },
        { name: 'price', type: 'number', dbType: 'DECIMAL', nullable: false, precision: 10, scale: 2, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'stock', type: 'number', dbType: 'INT', nullable: false, defaultValue: 0, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'isActive', type: 'boolean', dbType: 'BIT', nullable: false, defaultValue: true, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
      ],
      foreignKeys: [
        { name: 'FK_products_categories', column: 'categoryId', referencedTable: 'categories', referencedColumn: 'id', onDelete: 'restrict' },
      ],
      indexes: [
        { name: 'PK_products', columns: ['id'], isUnique: true, isPrimary: true },
        { name: 'IX_products_sku', columns: ['sku'], isUnique: true, isPrimary: false },
        { name: 'IX_products_categoryId', columns: ['categoryId'], isUnique: false, isPrimary: false },
      ],
    });

    // Customers table schema
    this.schemas.set('customers', {
      tableName: 'customers',
      primaryKey: 'id',
      columns: [
        { name: 'id', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: true, isForeignKey: false, isIdentity: true, isComputed: false },
        { name: 'firstName', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 50, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'lastName', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 50, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'email', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 100, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'phone', type: 'string', dbType: 'VARCHAR', nullable: true, maxLength: 20, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'city', type: 'string', dbType: 'VARCHAR', nullable: true, maxLength: 100, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'isActive', type: 'boolean', dbType: 'BIT', nullable: false, defaultValue: true, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'createdAt', type: 'date', dbType: 'DATETIME', nullable: false, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
      ],
      foreignKeys: [],
      indexes: [
        { name: 'PK_customers', columns: ['id'], isUnique: true, isPrimary: true },
        { name: 'IX_customers_email', columns: ['email'], isUnique: true, isPrimary: false },
      ],
    });

    // Orders table schema
    this.schemas.set('orders', {
      tableName: 'orders',
      primaryKey: 'id',
      columns: [
        { name: 'id', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: true, isForeignKey: false, isIdentity: true, isComputed: false },
        { name: 'orderNumber', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 20, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'customerId', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: false, isForeignKey: true, isIdentity: false, isComputed: false, references: { table: 'customers', column: 'id' } },
        { name: 'customerName', type: 'string', dbType: 'VARCHAR', nullable: true, maxLength: 100, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: true },
        { name: 'orderDate', type: 'date', dbType: 'DATE', nullable: false, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'total', type: 'number', dbType: 'DECIMAL', nullable: false, precision: 10, scale: 2, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'status', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 20, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'items', type: 'number', dbType: 'INT', nullable: false, defaultValue: 0, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
      ],
      foreignKeys: [
        { name: 'FK_orders_customers', column: 'customerId', referencedTable: 'customers', referencedColumn: 'id', onDelete: 'restrict' },
      ],
      indexes: [
        { name: 'PK_orders', columns: ['id'], isUnique: true, isPrimary: true },
        { name: 'IX_orders_orderNumber', columns: ['orderNumber'], isUnique: true, isPrimary: false },
        { name: 'IX_orders_customerId', columns: ['customerId'], isUnique: false, isPrimary: false },
        { name: 'IX_orders_orderDate', columns: ['orderDate'], isUnique: false, isPrimary: false },
      ],
    });

    // Order statuses lookup table schema
    this.schemas.set('order_statuses', {
      tableName: 'order_statuses',
      primaryKey: 'id',
      columns: [
        { name: 'id', type: 'number', dbType: 'INT', nullable: false, isPrimaryKey: true, isForeignKey: false, isIdentity: true, isComputed: false },
        { name: 'name', type: 'string', dbType: 'VARCHAR', nullable: false, maxLength: 50, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
        { name: 'color', type: 'string', dbType: 'VARCHAR', nullable: true, maxLength: 20, isPrimaryKey: false, isForeignKey: false, isIdentity: false, isComputed: false },
      ],
      foreignKeys: [],
      indexes: [
        { name: 'PK_order_statuses', columns: ['id'], isUnique: true, isPrimary: true },
      ],
    });
  }

  /**
   * Get all available table names
   */
  getTables(): Observable<string[]> {
    return of(Array.from(this.schemas.keys())).pipe(delay(100));
  }

  /**
   * Get schema for a specific table
   */
  getTableSchema(tableName: string): Observable<TableSchema | null> {
    const schema = this.schemas.get(tableName);
    if (!schema) {
      return of(null).pipe(delay(100));
    }
    return of({ ...schema }).pipe(delay(150));
  }

  /**
   * Get all table schemas
   */
  getAllSchemas(): Observable<TableSchema[]> {
    return of(Array.from(this.schemas.values())).pipe(delay(200));
  }

  /**
   * Get columns for a table
   */
  getColumns(tableName: string): Observable<ColumnSchema[]> {
    const schema = this.schemas.get(tableName);
    if (!schema) {
      return throwError(() => new Error(`Table '${tableName}' not found`));
    }
    return of([...schema.columns]).pipe(delay(100));
  }

  /**
   * Get editable columns (non-computed, non-identity)
   */
  getEditableColumns(tableName: string): Observable<ColumnSchema[]> {
    const schema = this.schemas.get(tableName);
    if (!schema) {
      return throwError(() => new Error(`Table '${tableName}' not found`));
    }
    const editableColumns = schema.columns.filter(
      (col) => !col.isComputed && !col.isIdentity
    );
    return of(editableColumns).pipe(delay(100));
  }

  /**
   * Get foreign keys for a table
   */
  getForeignKeys(tableName: string): Observable<ForeignKeySchema[]> {
    const schema = this.schemas.get(tableName);
    if (!schema) {
      return throwError(() => new Error(`Table '${tableName}' not found`));
    }
    return of([...schema.foreignKeys]).pipe(delay(100));
  }

  /**
   * Get primary key column name
   */
  getPrimaryKey(tableName: string): Observable<string | null> {
    const schema = this.schemas.get(tableName);
    if (!schema) {
      return of(null);
    }
    return of(schema.primaryKey).pipe(delay(50));
  }

  /**
   * Get tables that reference a given table
   */
  getReferencingTables(tableName: string): Observable<{ table: string; column: string; referencedColumn: string }[]> {
    const references: { table: string; column: string; referencedColumn: string }[] = [];

    this.schemas.forEach((schema, table) => {
      schema.foreignKeys.forEach((fk) => {
        if (fk.referencedTable === tableName) {
          references.push({
            table,
            column: fk.column,
            referencedColumn: fk.referencedColumn,
          });
        }
      });
    });

    return of(references).pipe(delay(100));
  }

  /**
   * Infer form field type from column schema
   */
  inferFieldType(column: ColumnSchema): string {
    if (column.references) {
      return 'select';
    }

    switch (column.type) {
      case 'number':
        return column.precision && column.scale ? 'number' : 'number';
      case 'boolean':
        return 'toggle';
      case 'date':
        return column.dbType === 'DATETIME' ? 'datetime' : 'date';
      case 'string':
        if (column.maxLength && column.maxLength > 255) {
          return 'textarea';
        }
        if (column.name.toLowerCase().includes('email')) {
          return 'email';
        }
        if (column.name.toLowerCase().includes('phone')) {
          return 'tel';
        }
        if (column.name.toLowerCase().includes('password')) {
          return 'password';
        }
        return 'text';
      default:
        return 'text';
    }
  }

  /**
   * Get validation rules from column schema
   */
  getColumnValidations(column: ColumnSchema): { type: string; value?: unknown; message: string }[] {
    const validations: { type: string; value?: unknown; message: string }[] = [];

    if (!column.nullable && !column.isIdentity && column.defaultValue === undefined) {
      validations.push({
        type: 'required',
        message: `${column.name} is required`,
      });
    }

    if (column.maxLength) {
      validations.push({
        type: 'maxLength',
        value: column.maxLength,
        message: `${column.name} must be at most ${column.maxLength} characters`,
      });
    }

    if (column.name.toLowerCase().includes('email')) {
      validations.push({
        type: 'email',
        message: 'Invalid email format',
      });
    }

    return validations;
  }
}
