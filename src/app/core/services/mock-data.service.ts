import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import {
  CrudRequest,
  CrudResponse,
  DataResponse,
  FilterExpression,
  FilterOperator,
  PaginationRequest,
  PaginationResponse,
  SortExpression,
} from '../../models';

interface MockRecord {
  id: number;
  [key: string]: unknown;
}

@Injectable({
  providedIn: 'root',
})
export class MockDataService {
  private readonly tables = signal<Map<string, MockRecord[]>>(new Map());
  private readonly nextIds = signal<Map<string, number>>(new Map());

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData(): void {
    const tables = new Map<string, MockRecord[]>();
    const nextIds = new Map<string, number>();

    // Users table
    tables.set('users', [
      { id: 1, username: 'admin', email: 'admin@example.com', firstName: 'Admin', lastName: 'User', role: 'Admin', isActive: true, createdAt: '2024-01-01' },
      { id: 2, username: 'manager', email: 'manager@example.com', firstName: 'Manager', lastName: 'User', role: 'Manager', isActive: true, createdAt: '2024-01-02' },
      { id: 3, username: 'viewer', email: 'viewer@example.com', firstName: 'Viewer', lastName: 'User', role: 'Viewer', isActive: true, createdAt: '2024-01-03' },
    ]);
    nextIds.set('users', 4);

    // Categories table
    tables.set('categories', [
      { id: 1, name: 'Electronics', description: 'Electronic devices and accessories', isActive: true },
      { id: 2, name: 'Clothing', description: 'Apparel and fashion items', isActive: true },
      { id: 3, name: 'Home & Garden', description: 'Home improvement and garden supplies', isActive: true },
      { id: 4, name: 'Sports', description: 'Sports equipment and gear', isActive: true },
      { id: 5, name: 'Books', description: 'Books and publications', isActive: true },
    ]);
    nextIds.set('categories', 6);

    // Products table
    tables.set('products', [
      { id: 1, name: 'Laptop Pro 15', sku: 'LPRO-15', categoryId: 1, category: 'Electronics', price: 1299.99, stock: 50, isActive: true },
      { id: 2, name: 'Wireless Mouse', sku: 'WM-001', categoryId: 1, category: 'Electronics', price: 29.99, stock: 200, isActive: true },
      { id: 3, name: 'USB-C Hub', sku: 'USBC-HUB', categoryId: 1, category: 'Electronics', price: 49.99, stock: 150, isActive: true },
      { id: 4, name: 'Cotton T-Shirt', sku: 'CTS-M', categoryId: 2, category: 'Clothing', price: 19.99, stock: 500, isActive: true },
      { id: 5, name: 'Denim Jeans', sku: 'DJ-32', categoryId: 2, category: 'Clothing', price: 59.99, stock: 300, isActive: true },
      { id: 6, name: 'Garden Hose 50ft', sku: 'GH-50', categoryId: 3, category: 'Home & Garden', price: 34.99, stock: 75, isActive: true },
      { id: 7, name: 'Soccer Ball', sku: 'SB-PRO', categoryId: 4, category: 'Sports', price: 24.99, stock: 100, isActive: true },
      { id: 8, name: 'Yoga Mat', sku: 'YM-ECO', categoryId: 4, category: 'Sports', price: 39.99, stock: 80, isActive: true },
      { id: 9, name: 'Programming Guide', sku: 'BK-PG', categoryId: 5, category: 'Books', price: 44.99, stock: 60, isActive: true },
      { id: 10, name: 'Cookbook Deluxe', sku: 'BK-CB', categoryId: 5, category: 'Books', price: 29.99, stock: 45, isActive: false },
    ]);
    nextIds.set('products', 11);

    // Customers table
    tables.set('customers', [
      { id: 1, firstName: 'John', lastName: 'Doe', email: 'john.doe@email.com', phone: '555-0101', city: 'New York', isActive: true, createdAt: '2024-01-15' },
      { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@email.com', phone: '555-0102', city: 'Los Angeles', isActive: true, createdAt: '2024-01-16' },
      { id: 3, firstName: 'Bob', lastName: 'Johnson', email: 'bob.j@email.com', phone: '555-0103', city: 'Chicago', isActive: true, createdAt: '2024-01-17' },
      { id: 4, firstName: 'Alice', lastName: 'Williams', email: 'alice.w@email.com', phone: '555-0104', city: 'Houston', isActive: true, createdAt: '2024-01-18' },
      { id: 5, firstName: 'Charlie', lastName: 'Brown', email: 'charlie.b@email.com', phone: '555-0105', city: 'Phoenix', isActive: false, createdAt: '2024-01-19' },
    ]);
    nextIds.set('customers', 6);

    // Orders table
    tables.set('orders', [
      { id: 1, orderNumber: 'ORD-2024-001', customerId: 1, customerName: 'John Doe', orderDate: '2024-02-01', total: 1349.97, status: 'Completed', items: 3 },
      { id: 2, orderNumber: 'ORD-2024-002', customerId: 2, customerName: 'Jane Smith', orderDate: '2024-02-02', total: 89.97, status: 'Processing', items: 2 },
      { id: 3, orderNumber: 'ORD-2024-003', customerId: 3, customerName: 'Bob Johnson', orderDate: '2024-02-03', total: 59.99, status: 'Shipped', items: 1 },
      { id: 4, orderNumber: 'ORD-2024-004', customerId: 1, customerName: 'John Doe', orderDate: '2024-02-04', total: 234.95, status: 'Pending', items: 5 },
      { id: 5, orderNumber: 'ORD-2024-005', customerId: 4, customerName: 'Alice Williams', orderDate: '2024-02-05', total: 79.98, status: 'Completed', items: 2 },
      { id: 6, orderNumber: 'ORD-2024-006', customerId: 2, customerName: 'Jane Smith', orderDate: '2024-02-06', total: 1299.99, status: 'Processing', items: 1 },
      { id: 7, orderNumber: 'ORD-2024-007', customerId: 5, customerName: 'Charlie Brown', orderDate: '2024-02-07', total: 44.99, status: 'Cancelled', items: 1 },
      { id: 8, orderNumber: 'ORD-2024-008', customerId: 3, customerName: 'Bob Johnson', orderDate: '2024-02-08', total: 159.96, status: 'Completed', items: 4 },
    ]);
    nextIds.set('orders', 9);

    // Order statuses lookup
    tables.set('order_statuses', [
      { id: 1, name: 'Pending', color: '#f59e0b' },
      { id: 2, name: 'Processing', color: '#3b82f6' },
      { id: 3, name: 'Shipped', color: '#8b5cf6' },
      { id: 4, name: 'Completed', color: '#10b981' },
      { id: 5, name: 'Cancelled', color: '#ef4444' },
    ]);
    nextIds.set('order_statuses', 6);

    this.tables.set(tables);
    this.nextIds.set(nextIds);
  }

  // Generic CRUD Operations

  execute(request: CrudRequest): Observable<CrudResponse> {
    switch (request.operation) {
      case 'list':
        return this.list(request.table, {
          filter: request.filter,
          sort: request.sort,
          pagination: request.pagination,
          select: request.select,
        });
      case 'read':
        return this.read(request.table, request.filter);
      case 'create':
        return this.create(request.table, request.data ?? {});
      case 'update':
        return this.update(request.table, request.data ?? {}, request.filter);
      case 'delete':
        return this.delete(request.table, request.filter);
      default:
        return throwError(() => new Error('Invalid operation'));
    }
  }

  list(
    table: string,
    options: {
      filter?: FilterExpression;
      sort?: SortExpression[];
      pagination?: PaginationRequest;
      select?: string[];
    } = {}
  ): Observable<CrudResponse<MockRecord[]>> {
    const data = this.tables().get(table);
    if (!data) {
      return throwError(() => new Error(`Table '${table}' not found`));
    }

    let result = [...data];

    // Apply filtering
    if (options.filter) {
      result = this.applyFilter(result, options.filter);
    }

    const totalRecords = result.length;

    // Apply sorting
    if (options.sort && options.sort.length > 0) {
      result = this.applySort(result, options.sort);
    }

    // Apply pagination
    let paginationResponse: PaginationResponse | undefined;
    if (options.pagination) {
      const { page, pageSize } = options.pagination;
      const start = (page - 1) * pageSize;
      result = result.slice(start, start + pageSize);
      paginationResponse = {
        page,
        pageSize,
        totalRecords,
        totalPages: Math.ceil(totalRecords / pageSize),
      };
    }

    // Apply field selection
    if (options.select && options.select.length > 0) {
      result = result.map((record) => {
        const selected: MockRecord = { id: record.id };
        options.select!.forEach((field) => {
          if (field in record) {
            selected[field] = record[field];
          }
        });
        return selected;
      });
    }

    return of({
      success: true,
      data: result,
      pagination: paginationResponse,
    }).pipe(delay(200));
  }

  read(table: string, filter?: FilterExpression): Observable<CrudResponse<MockRecord | null>> {
    const data = this.tables().get(table);
    if (!data) {
      return throwError(() => new Error(`Table '${table}' not found`));
    }

    let result = filter ? this.applyFilter(data, filter) : data;
    const record = result[0] ?? null;

    return of({
      success: true,
      data: record,
    }).pipe(delay(100));
  }

  create(table: string, record: Record<string, unknown>): Observable<CrudResponse<MockRecord>> {
    const data = this.tables().get(table);
    if (!data) {
      return throwError(() => new Error(`Table '${table}' not found`));
    }

    const nextId = this.nextIds().get(table) ?? 1;
    const newRecord: MockRecord = {
      ...record,
      id: nextId,
    };

    this.tables.update((tables) => {
      const newTables = new Map(tables);
      newTables.set(table, [...data, newRecord]);
      return newTables;
    });

    this.nextIds.update((ids) => {
      const newIds = new Map(ids);
      newIds.set(table, nextId + 1);
      return newIds;
    });

    return of({
      success: true,
      data: newRecord,
      insertedId: nextId,
      affectedRows: 1,
    }).pipe(delay(200));
  }

  update(
    table: string,
    updates: Record<string, unknown>,
    filter?: FilterExpression
  ): Observable<CrudResponse<MockRecord[]>> {
    const data = this.tables().get(table);
    if (!data) {
      return throwError(() => new Error(`Table '${table}' not found`));
    }

    const toUpdate = filter ? this.applyFilter(data, filter) : [];
    const idsToUpdate = new Set(toUpdate.map((r) => r.id));

    const updatedRecords: MockRecord[] = [];
    const newData = data.map((record) => {
      if (idsToUpdate.has(record.id)) {
        const updated = { ...record, ...updates };
        updatedRecords.push(updated);
        return updated;
      }
      return record;
    });

    this.tables.update((tables) => {
      const newTables = new Map(tables);
      newTables.set(table, newData);
      return newTables;
    });

    return of({
      success: true,
      data: updatedRecords,
      affectedRows: updatedRecords.length,
    }).pipe(delay(200));
  }

  delete(table: string, filter?: FilterExpression): Observable<CrudResponse<null>> {
    const data = this.tables().get(table);
    if (!data) {
      return throwError(() => new Error(`Table '${table}' not found`));
    }

    const toDelete = filter ? this.applyFilter(data, filter) : [];
    const idsToDelete = new Set(toDelete.map((r) => r.id));

    const newData = data.filter((record) => !idsToDelete.has(record.id));

    this.tables.update((tables) => {
      const newTables = new Map(tables);
      newTables.set(table, newData);
      return newTables;
    });

    return of({
      success: true,
      data: null,
      affectedRows: idsToDelete.size,
    }).pipe(delay(200));
  }

  // Helper methods

  private applyFilter(data: MockRecord[], filter: FilterExpression): MockRecord[] {
    if (filter.type === 'simple' && filter.field && filter.operator) {
      return data.filter((record) =>
        this.evaluateCondition(record[filter.field!], filter.operator!, filter.value)
      );
    }

    if (filter.type === 'complex' && filter.conditions) {
      const operator = filter.logicalOperator ?? 'and';
      return data.filter((record) => {
        const results = filter.conditions!.map((condition) =>
          this.applyFilter([record], condition).length > 0
        );
        return operator === 'and'
          ? results.every(Boolean)
          : results.some(Boolean);
      });
    }

    return data;
  }

  private evaluateCondition(
    value: unknown,
    operator: FilterOperator,
    compareValue: unknown
  ): boolean {
    const strValue = String(value).toLowerCase();
    const strCompare = String(compareValue).toLowerCase();

    switch (operator) {
      case 'equals':
        return value === compareValue;
      case 'not-equals':
        return value !== compareValue;
      case 'greater-than':
        return Number(value) > Number(compareValue);
      case 'greater-than-or-equal':
        return Number(value) >= Number(compareValue);
      case 'less-than':
        return Number(value) < Number(compareValue);
      case 'less-than-or-equal':
        return Number(value) <= Number(compareValue);
      case 'contains':
        return strValue.includes(strCompare);
      case 'not-contains':
        return !strValue.includes(strCompare);
      case 'starts-with':
        return strValue.startsWith(strCompare);
      case 'ends-with':
        return strValue.endsWith(strCompare);
      case 'in':
        return Array.isArray(compareValue) && compareValue.includes(value);
      case 'not-in':
        return Array.isArray(compareValue) && !compareValue.includes(value);
      case 'is-null':
        return value === null || value === undefined;
      case 'is-not-null':
        return value !== null && value !== undefined;
      default:
        return true;
    }
  }

  private applySort(data: MockRecord[], sort: SortExpression[]): MockRecord[] {
    return [...data].sort((a, b) => {
      for (const { field, direction } of sort) {
        const aVal = a[field];
        const bVal = b[field];
        const multiplier = direction === 'asc' ? 1 : -1;

        if (aVal === bVal) continue;
        if (aVal === null || aVal === undefined) return 1 * multiplier;
        if (bVal === null || bVal === undefined) return -1 * multiplier;

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return (aVal - bVal) * multiplier;
        }

        return String(aVal).localeCompare(String(bVal)) * multiplier;
      }
      return 0;
    });
  }

  // Table info

  getTables(): Observable<string[]> {
    return of(Array.from(this.tables().keys())).pipe(delay(100));
  }

  getTableData(table: string): Observable<MockRecord[]> {
    const data = this.tables().get(table);
    if (!data) {
      return throwError(() => new Error(`Table '${table}' not found`));
    }
    return of([...data]).pipe(delay(100));
  }

  // Simulated stored procedures
  executeStoredProcedure(
    name: string,
    params: Record<string, unknown>
  ): Observable<DataResponse> {
    switch (name) {
      case 'sp_GetOrdersWithDetails':
        return this.spGetOrdersWithDetails(params);
      case 'sp_GetDashboardStats':
        return this.spGetDashboardStats();
      case 'sp_CreateOrderWithItems':
        return this.spCreateOrderWithItems(params);
      default:
        return throwError(() => new Error(`Stored procedure '${name}' not found`));
    }
  }

  private spGetOrdersWithDetails(params: Record<string, unknown>): Observable<DataResponse> {
    const orders = this.tables().get('orders') ?? [];
    const customers = this.tables().get('customers') ?? [];

    const result = orders.map((order) => {
      const customer = customers.find((c) => c.id === order['customerId']);
      return {
        ...order,
        customer: customer ?? null,
      };
    });

    return of({
      success: true,
      data: result,
    }).pipe(delay(300));
  }

  private spGetDashboardStats(): Observable<DataResponse> {
    const orders = this.tables().get('orders') ?? [];
    const products = this.tables().get('products') ?? [];
    const customers = this.tables().get('customers') ?? [];

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o['total']) || 0), 0);
    const totalCustomers = customers.filter((c) => c['isActive']).length;
    const totalProducts = products.filter((p) => p['isActive']).length;

    return of({
      success: true,
      data: {
        totalOrders,
        totalRevenue,
        totalCustomers,
        totalProducts,
        recentOrders: orders.slice(-5),
        lowStockProducts: products.filter((p) => (Number(p['stock']) || 0) < 20),
      },
    }).pipe(delay(200));
  }

  private spCreateOrderWithItems(params: Record<string, unknown>): Observable<DataResponse> {
    const orderId = this.nextIds().get('orders') ?? 1;
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(orderId).padStart(3, '0')}`;

    const newOrder: MockRecord = {
      id: orderId,
      orderNumber,
      customerId: params['customerId'] as number,
      customerName: params['customerName'] as string,
      orderDate: new Date().toISOString().split('T')[0],
      total: params['total'] as number,
      status: 'Pending',
      items: (params['items'] as unknown[])?.length ?? 0,
    };

    this.tables.update((tables) => {
      const newTables = new Map(tables);
      const orders = tables.get('orders') ?? [];
      newTables.set('orders', [...orders, newOrder]);
      return newTables;
    });

    this.nextIds.update((ids) => {
      const newIds = new Map(ids);
      newIds.set('orders', orderId + 1);
      return newIds;
    });

    return of({
      success: true,
      data: newOrder,
      message: 'Order created successfully',
    }).pipe(delay(300));
  }
}
