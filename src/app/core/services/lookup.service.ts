import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, map } from 'rxjs';
import { LookupData, LookupItem } from '../../models';
import { MockDataService } from './mock-data.service';

interface LookupConfig {
  table: string;
  valueField: string;
  labelField: string;
  filter?: Record<string, unknown>;
  orderBy?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LookupService {
  private readonly cache = signal<Map<string, LookupData>>(new Map());

  private readonly lookupConfigs: Map<string, LookupConfig> = new Map([
    ['categories', { table: 'categories', valueField: 'id', labelField: 'name', filter: { isActive: true }, orderBy: 'name' }],
    ['order_statuses', { table: 'order_statuses', valueField: 'name', labelField: 'name', orderBy: 'id' }],
    ['customers', { table: 'customers', valueField: 'id', labelField: 'firstName,lastName', filter: { isActive: true }, orderBy: 'lastName' }],
    ['users', { table: 'users', valueField: 'id', labelField: 'firstName,lastName', filter: { isActive: true }, orderBy: 'lastName' }],
    ['products', { table: 'products', valueField: 'id', labelField: 'name', filter: { isActive: true }, orderBy: 'name' }],
    ['roles', { table: 'roles', valueField: 'name', labelField: 'name', orderBy: 'name' }],
  ]);

  constructor(private mockDataService: MockDataService) {}

  /**
   * Get lookup data by name
   */
  getLookup(lookupName: string, forceRefresh = false): Observable<LookupItem[]> {
    const cached = this.cache().get(lookupName);
    if (cached && !forceRefresh && !this.isExpired(cached)) {
      return of(cached.items);
    }

    const config = this.lookupConfigs.get(lookupName);
    if (!config) {
      return of(this.getStaticLookup(lookupName));
    }

    return this.loadLookup(lookupName, config);
  }

  /**
   * Get lookup data with full metadata
   */
  getLookupData(lookupName: string): Observable<LookupData> {
    const cached = this.cache().get(lookupName);
    if (cached && !this.isExpired(cached)) {
      return of(cached);
    }

    const config = this.lookupConfigs.get(lookupName);
    if (!config) {
      const staticItems = this.getStaticLookup(lookupName);
      const lookupData: LookupData = {
        id: lookupName,
        sourceTable: '',
        valueField: 'value',
        displayField: 'label',
        items: staticItems,
        isLoading: false,
        lastLoaded: new Date().toISOString(),
      };
      return of(lookupData);
    }

    return this.loadLookup(lookupName, config).pipe(
      map((items) => {
        const lookupData = this.cache().get(lookupName)!;
        return lookupData;
      })
    );
  }

  /**
   * Load lookup from mock data service
   */
  private loadLookup(lookupName: string, config: LookupConfig): Observable<LookupItem[]> {
    this.updateCacheState(lookupName, { isLoading: true });

    return this.mockDataService.getTableData(config.table).pipe(
      delay(100),
      map((data) => {
        // Apply filter if specified
        let filteredData = data;
        if (config.filter) {
          filteredData = data.filter((item) => {
            return Object.entries(config.filter!).every(
              ([key, value]) => item[key] === value
            );
          });
        }

        // Sort if specified
        if (config.orderBy) {
          filteredData.sort((a, b) => {
            const aVal = String(a[config.orderBy!] ?? '');
            const bVal = String(b[config.orderBy!] ?? '');
            return aVal.localeCompare(bVal);
          });
        }

        // Map to lookup items
        const items: LookupItem[] = filteredData.map((item) => {
          const labelFields = config.labelField.split(',');
          const label = labelFields
            .map((field) => item[field.trim()])
            .filter(Boolean)
            .join(' ');

          return {
            value: item[config.valueField],
            label,
            data: item,
          };
        });

        // Update cache
        const lookupData: LookupData = {
          id: lookupName,
          sourceTable: config.table,
          valueField: config.valueField,
          displayField: config.labelField,
          items,
          isLoading: false,
          lastLoaded: new Date().toISOString(),
        };

        this.cache.update((cache) => {
          const newCache = new Map(cache);
          newCache.set(lookupName, lookupData);
          return newCache;
        });

        return items;
      })
    );
  }

  /**
   * Get static lookup values (for non-database lookups)
   */
  private getStaticLookup(lookupName: string): LookupItem[] {
    const staticLookups: Record<string, LookupItem[]> = {
      boolean: [
        { value: true, label: 'Yes' },
        { value: false, label: 'No' },
      ],
      status: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'pending', label: 'Pending' },
      ],
      priority: [
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
        { value: 'urgent', label: 'Urgent' },
      ],
      roles: [
        { value: 'Admin', label: 'Administrator' },
        { value: 'Manager', label: 'Manager' },
        { value: 'Viewer', label: 'Viewer' },
      ],
      visibility: [
        { value: 'public', label: 'Public' },
        { value: 'private', label: 'Private' },
        { value: 'restricted', label: 'Restricted' },
      ],
      frequency: [
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly' },
      ],
      countries: [
        { value: 'US', label: 'United States' },
        { value: 'CA', label: 'Canada' },
        { value: 'UK', label: 'United Kingdom' },
        { value: 'DE', label: 'Germany' },
        { value: 'FR', label: 'France' },
        { value: 'JP', label: 'Japan' },
        { value: 'AU', label: 'Australia' },
      ],
      currencies: [
        { value: 'USD', label: 'US Dollar' },
        { value: 'EUR', label: 'Euro' },
        { value: 'GBP', label: 'British Pound' },
        { value: 'JPY', label: 'Japanese Yen' },
        { value: 'CAD', label: 'Canadian Dollar' },
        { value: 'AUD', label: 'Australian Dollar' },
      ],
    };

    return staticLookups[lookupName] ?? [];
  }

  /**
   * Check if cached lookup is expired (5 minutes)
   */
  private isExpired(lookupData: LookupData): boolean {
    if (!lookupData.lastLoaded) return true;
    const expirationMs = 5 * 60 * 1000; // 5 minutes
    const lastLoaded = new Date(lookupData.lastLoaded).getTime();
    return Date.now() - lastLoaded > expirationMs;
  }

  /**
   * Update cache state
   */
  private updateCacheState(lookupName: string, updates: Partial<LookupData>): void {
    this.cache.update((cache) => {
      const newCache = new Map(cache);
      const existing = newCache.get(lookupName) ?? {
        id: lookupName,
        sourceTable: '',
        valueField: '',
        displayField: '',
        items: [],
        isLoading: false,
      };
      newCache.set(lookupName, { ...existing, ...updates });
      return newCache;
    });
  }

  /**
   * Clear cached lookup
   */
  clearCache(lookupName?: string): void {
    if (lookupName) {
      this.cache.update((cache) => {
        const newCache = new Map(cache);
        newCache.delete(lookupName);
        return newCache;
      });
    } else {
      this.cache.set(new Map());
    }
  }

  /**
   * Refresh specific lookup
   */
  refreshLookup(lookupName: string): Observable<LookupItem[]> {
    return this.getLookup(lookupName, true);
  }

  /**
   * Search lookup items
   */
  searchLookup(lookupName: string, query: string): Observable<LookupItem[]> {
    return this.getLookup(lookupName).pipe(
      map((items) => {
        if (!query) return items;
        const lowerQuery = query.toLowerCase();
        return items.filter((item) =>
          item.label.toLowerCase().includes(lowerQuery)
        );
      })
    );
  }

  /**
   * Get lookup item by value
   */
  getLookupItem(lookupName: string, value: unknown): Observable<LookupItem | null> {
    return this.getLookup(lookupName).pipe(
      map((items) => items.find((item) => item.value === value) ?? null)
    );
  }

  /**
   * Get display label for a value
   */
  getLabel(lookupName: string, value: unknown): Observable<string> {
    return this.getLookupItem(lookupName, value).pipe(
      map((item) => item?.label ?? String(value))
    );
  }

  /**
   * Register a custom lookup configuration
   */
  registerLookup(name: string, config: LookupConfig): void {
    this.lookupConfigs.set(name, config);
  }

  /**
   * Get all available lookup names
   */
  getAvailableLookups(): string[] {
    return Array.from(this.lookupConfigs.keys());
  }
}
