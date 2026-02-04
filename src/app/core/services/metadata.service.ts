import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import {
  ScreenDefinition,
  ScreenListItem,
  Module,
  ScreenType,
  ComponentNode,
} from '../../models';

@Injectable({
  providedIn: 'root',
})
export class MetadataService {
  private readonly screens = signal<Map<string, ScreenDefinition>>(new Map());
  private readonly modules = signal<Module[]>([]);

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // Initialize default modules
    const defaultModules: Module[] = [
      {
        id: 'mod-1',
        name: 'Dashboard',
        slug: 'dashboard',
        icon: 'pi pi-home',
        description: 'Main dashboard and analytics',
        order: 1,
        isActive: true,
        screens: [],
      },
      {
        id: 'mod-2',
        name: 'Orders',
        slug: 'orders',
        icon: 'pi pi-shopping-cart',
        description: 'Order management',
        order: 2,
        isActive: true,
        screens: [],
      },
      {
        id: 'mod-3',
        name: 'Products',
        slug: 'products',
        icon: 'pi pi-box',
        description: 'Product catalog',
        order: 3,
        isActive: true,
        screens: [],
      },
      {
        id: 'mod-4',
        name: 'Customers',
        slug: 'customers',
        icon: 'pi pi-users',
        description: 'Customer management',
        order: 4,
        isActive: true,
        screens: [],
      },
      {
        id: 'mod-5',
        name: 'Reports',
        slug: 'reports',
        icon: 'pi pi-chart-bar',
        description: 'Reports and analytics',
        order: 5,
        isActive: true,
        screens: [],
      },
      {
        id: 'mod-6',
        name: 'Settings',
        slug: 'settings',
        icon: 'pi pi-cog',
        description: 'System settings',
        order: 6,
        isActive: true,
        screens: [],
      },
    ];

    this.modules.set(defaultModules);

    // Initialize some default screens
    const defaultScreens: ScreenDefinition[] = [
      this.createDashboardScreen(),
      this.createOrdersListScreen(),
      this.createProductsListScreen(),
    ];

    const screenMap = new Map<string, ScreenDefinition>();
    defaultScreens.forEach((screen) => {
      screenMap.set(screen.id, screen);
    });
    this.screens.set(screenMap);
  }

  private createDashboardScreen(): ScreenDefinition {
    return {
      id: 'screen-dashboard',
      name: 'Dashboard',
      slug: 'dashboard',
      type: 'dashboard',
      moduleId: 'mod-1',
      description: 'Main dashboard with key metrics',
      icon: 'pi pi-home',
      layout: {
        root: {
          id: 'root',
          type: 'container',
          name: 'Dashboard Container',
          props: {},
          bindings: [],
          validations: [],
          visibility: { type: 'always' },
          styles: { padding: '1rem' },
          events: [],
          children: [
            {
              id: 'row-1',
              type: 'row',
              name: 'Stats Row',
              props: {},
              bindings: [],
              validations: [],
              visibility: { type: 'always' },
              styles: { gap: '1rem', marginBottom: '1rem' },
              events: [],
              children: [
                this.createStatCard('stat-1', 'Total Orders', '1,234', 'pi pi-shopping-cart', '#4f46e5'),
                this.createStatCard('stat-2', 'Revenue', '$45,678', 'pi pi-dollar', '#10b981'),
                this.createStatCard('stat-3', 'Customers', '892', 'pi pi-users', '#f59e0b'),
                this.createStatCard('stat-4', 'Products', '156', 'pi pi-box', '#ef4444'),
              ],
            },
          ],
        },
      },
      styles: {
        backgroundColor: '#f8fafc',
        padding: '1rem',
      },
      permissions: {
        viewRoles: [],
        componentPermissions: {},
        actionPermissions: {},
      },
      rules: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'system',
      version: 1,
      isPublished: true,
    };
  }

  private createStatCard(
    id: string,
    title: string,
    value: string,
    icon: string,
    color: string
  ): ComponentNode {
    return {
      id,
      type: 'stat-card',
      name: title,
      props: {
        title,
        value,
        icon,
        color,
      },
      bindings: [],
      validations: [],
      visibility: { type: 'always' },
      styles: { flex: '1' },
      events: [],
    };
  }

  private createOrdersListScreen(): ScreenDefinition {
    return {
      id: 'screen-orders',
      name: 'Orders',
      slug: 'orders-list',
      type: 'generic-crud',
      moduleId: 'mod-2',
      description: 'Order management screen',
      icon: 'pi pi-shopping-cart',
      dataSource: {
        type: 'table',
        tableName: 'orders',
        primaryKey: 'id',
        displayField: 'orderNumber',
        columns: [
          { field: 'id', header: 'ID', type: 'number', visible: false, sortable: true, filterable: false, editable: false },
          { field: 'orderNumber', header: 'Order #', type: 'string', visible: true, sortable: true, filterable: true, editable: false },
          { field: 'customerName', header: 'Customer', type: 'string', visible: true, sortable: true, filterable: true, editable: true },
          { field: 'orderDate', header: 'Date', type: 'date', visible: true, sortable: true, filterable: true, editable: true },
          { field: 'total', header: 'Total', type: 'number', visible: true, sortable: true, filterable: true, editable: true, format: 'currency' },
          { field: 'status', header: 'Status', type: 'lookup', visible: true, sortable: true, filterable: true, editable: true },
        ],
        pagination: { enabled: true, defaultPageSize: 10, pageSizeOptions: [10, 25, 50, 100], showPageSizeSelector: true },
        sorting: { enabled: true, defaultSortField: 'orderDate', defaultSortOrder: 'desc', multiSort: false },
        filtering: { enabled: true, globalSearch: true, columnFilters: true, advancedFilters: false },
        allowCreate: true,
        allowEdit: true,
        allowDelete: true,
        allowExport: true,
      },
      layout: {
        root: {
          id: 'root',
          type: 'container',
          name: 'Orders Container',
          props: {},
          bindings: [],
          validations: [],
          visibility: { type: 'always' },
          styles: { padding: '1rem' },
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'system',
      version: 1,
      isPublished: true,
    };
  }

  private createProductsListScreen(): ScreenDefinition {
    return {
      id: 'screen-products',
      name: 'Products',
      slug: 'products-list',
      type: 'generic-crud',
      moduleId: 'mod-3',
      description: 'Product catalog management',
      icon: 'pi pi-box',
      dataSource: {
        type: 'table',
        tableName: 'products',
        primaryKey: 'id',
        displayField: 'name',
        columns: [
          { field: 'id', header: 'ID', type: 'number', visible: false, sortable: true, filterable: false, editable: false },
          { field: 'name', header: 'Product Name', type: 'string', visible: true, sortable: true, filterable: true, editable: true },
          { field: 'sku', header: 'SKU', type: 'string', visible: true, sortable: true, filterable: true, editable: true },
          { field: 'category', header: 'Category', type: 'lookup', visible: true, sortable: true, filterable: true, editable: true },
          { field: 'price', header: 'Price', type: 'number', visible: true, sortable: true, filterable: true, editable: true, format: 'currency' },
          { field: 'stock', header: 'Stock', type: 'number', visible: true, sortable: true, filterable: true, editable: true },
          { field: 'isActive', header: 'Active', type: 'boolean', visible: true, sortable: true, filterable: true, editable: true },
        ],
        pagination: { enabled: true, defaultPageSize: 10, pageSizeOptions: [10, 25, 50, 100], showPageSizeSelector: true },
        sorting: { enabled: true, defaultSortField: 'name', defaultSortOrder: 'asc', multiSort: false },
        filtering: { enabled: true, globalSearch: true, columnFilters: true, advancedFilters: false },
        allowCreate: true,
        allowEdit: true,
        allowDelete: true,
        allowExport: true,
      },
      layout: {
        root: {
          id: 'root',
          type: 'container',
          name: 'Products Container',
          props: {},
          bindings: [],
          validations: [],
          visibility: { type: 'always' },
          styles: { padding: '1rem' },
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'system',
      version: 1,
      isPublished: true,
    };
  }

  // CRUD Operations for Screens

  getScreens(): Observable<ScreenListItem[]> {
    const screens = Array.from(this.screens().values());
    const modules = this.modules();

    const items: ScreenListItem[] = screens.map((screen) => {
      const module = modules.find((m) => m.id === screen.moduleId);
      return {
        id: screen.id,
        name: screen.name,
        slug: screen.slug,
        type: screen.type,
        moduleId: screen.moduleId,
        moduleName: module?.name ?? 'Unknown',
        description: screen.description,
        icon: screen.icon,
        isPublished: screen.isPublished,
        updatedAt: screen.updatedAt,
        updatedBy: screen.createdBy,
      };
    });

    return of(items).pipe(delay(200));
  }

  getScreen(id: string): Observable<ScreenDefinition | null> {
    const screen = this.screens().get(id) ?? null;
    return of(screen).pipe(delay(100));
  }

  getScreenBySlug(slug: string): Observable<ScreenDefinition | null> {
    const screens = Array.from(this.screens().values());
    const screen = screens.find((s) => s.slug === slug) ?? null;
    return of(screen).pipe(delay(100));
  }

  saveScreen(screen: ScreenDefinition): Observable<ScreenDefinition> {
    const now = new Date().toISOString();
    const updatedScreen: ScreenDefinition = {
      ...screen,
      updatedAt: now,
      version: screen.version + 1,
    };

    this.screens.update((map) => {
      const newMap = new Map(map);
      newMap.set(screen.id, updatedScreen);
      return newMap;
    });

    return of(updatedScreen).pipe(delay(300));
  }

  createScreen(
    screen: Omit<ScreenDefinition, 'id' | 'createdAt' | 'updatedAt' | 'version'>
  ): Observable<ScreenDefinition> {
    const now = new Date().toISOString();
    const newScreen: ScreenDefinition = {
      ...screen,
      id: 'screen-' + Date.now(),
      createdAt: now,
      updatedAt: now,
      version: 1,
    };

    this.screens.update((map) => {
      const newMap = new Map(map);
      newMap.set(newScreen.id, newScreen);
      return newMap;
    });

    return of(newScreen).pipe(delay(300));
  }

  deleteScreen(id: string): Observable<boolean> {
    if (!this.screens().has(id)) {
      return throwError(() => new Error('Screen not found'));
    }

    this.screens.update((map) => {
      const newMap = new Map(map);
      newMap.delete(id);
      return newMap;
    });

    return of(true).pipe(delay(200));
  }

  duplicateScreen(id: string, newName: string): Observable<ScreenDefinition> {
    const original = this.screens().get(id);
    if (!original) {
      return throwError(() => new Error('Screen not found'));
    }

    const now = new Date().toISOString();
    const duplicate: ScreenDefinition = {
      ...original,
      id: 'screen-' + Date.now(),
      name: newName,
      slug: this.generateSlug(newName),
      createdAt: now,
      updatedAt: now,
      version: 1,
      isPublished: false,
    };

    this.screens.update((map) => {
      const newMap = new Map(map);
      newMap.set(duplicate.id, duplicate);
      return newMap;
    });

    return of(duplicate).pipe(delay(300));
  }

  // Module Operations

  getModules(): Observable<Module[]> {
    return of(this.modules()).pipe(delay(100));
  }

  getModule(id: string): Observable<Module | null> {
    const module = this.modules().find((m) => m.id === id) ?? null;
    return of(module).pipe(delay(100));
  }

  saveModule(module: Module): Observable<Module> {
    this.modules.update((modules) =>
      modules.map((m) => (m.id === module.id ? module : m))
    );
    return of(module).pipe(delay(200));
  }

  createModule(
    module: Omit<Module, 'id' | 'screens'>
  ): Observable<Module> {
    const newModule: Module = {
      ...module,
      id: 'mod-' + Date.now(),
      screens: [],
    };

    this.modules.update((modules) => [...modules, newModule]);
    return of(newModule).pipe(delay(200));
  }

  // Utility Methods

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  validateSlug(slug: string, excludeId?: string): Observable<boolean> {
    const screens = Array.from(this.screens().values());
    const exists = screens.some(
      (s) => s.slug === slug && s.id !== excludeId
    );
    return of(!exists).pipe(delay(100));
  }

  getScreensByModule(moduleId: string): Observable<ScreenListItem[]> {
    return this.getScreens().pipe(
      delay(0),
    );
  }

  getScreensByType(type: ScreenType): Observable<ScreenListItem[]> {
    return this.getScreens().pipe(
      delay(0),
    );
  }
}
