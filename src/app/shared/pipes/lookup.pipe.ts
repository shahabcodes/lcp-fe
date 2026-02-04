import { Pipe, PipeTransform, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { LookupService } from '../../core/services/lookup.service';

/**
 * Lookup Pipe
 * Transforms a value to its display label using lookup service
 *
 * Usage:
 * ```html
 * {{ categoryId | lookup:'categories' | async }}
 * {{ status | lookup:'order_statuses' | async }}
 * ```
 */
@Pipe({
  name: 'lookup',
  standalone: true,
})
export class LookupPipe implements PipeTransform {
  private lookupService = inject(LookupService);

  transform(value: unknown, lookupName: string): Observable<string> {
    if (value === null || value === undefined) {
      return of('');
    }

    return this.lookupService.getLabel(lookupName, value).pipe(
      catchError(() => of(String(value)))
    );
  }
}

/**
 * Lookup Sync Pipe
 * Synchronous version that returns value directly if not found
 *
 * Usage:
 * ```html
 * {{ status | lookupSync:'order_statuses':statusMap }}
 * ```
 */
@Pipe({
  name: 'lookupSync',
  standalone: true,
})
export class LookupSyncPipe implements PipeTransform {
  transform(
    value: unknown,
    lookupName: string,
    lookupMap: Map<unknown, string> | Record<string, string>
  ): string {
    if (value === null || value === undefined) {
      return '';
    }

    if (lookupMap instanceof Map) {
      return lookupMap.get(value) ?? String(value);
    }

    return lookupMap[String(value)] ?? String(value);
  }
}

/**
 * Boolean Label Pipe
 * Transforms boolean values to Yes/No or custom labels
 *
 * Usage:
 * ```html
 * {{ isActive | boolLabel }}
 * {{ isActive | boolLabel:'Active':'Inactive' }}
 * ```
 */
@Pipe({
  name: 'boolLabel',
  standalone: true,
})
export class BoolLabelPipe implements PipeTransform {
  transform(
    value: boolean | null | undefined,
    trueLabel = 'Yes',
    falseLabel = 'No',
    nullLabel = '-'
  ): string {
    if (value === null || value === undefined) {
      return nullLabel;
    }
    return value ? trueLabel : falseLabel;
  }
}

/**
 * Status Badge Pipe
 * Returns a badge configuration for status values
 *
 * Usage:
 * ```html
 * <p-tag [severity]="(status | statusBadge).severity">{{ (status | statusBadge).label }}</p-tag>
 * ```
 */
@Pipe({
  name: 'statusBadge',
  standalone: true,
})
export class StatusBadgePipe implements PipeTransform {
  private readonly statusConfig: Record<string, { label: string; severity: string }> = {
    active: { label: 'Active', severity: 'success' },
    inactive: { label: 'Inactive', severity: 'secondary' },
    pending: { label: 'Pending', severity: 'warn' },
    processing: { label: 'Processing', severity: 'info' },
    completed: { label: 'Completed', severity: 'success' },
    cancelled: { label: 'Cancelled', severity: 'danger' },
    shipped: { label: 'Shipped', severity: 'info' },
    delivered: { label: 'Delivered', severity: 'success' },
    returned: { label: 'Returned', severity: 'warn' },
    refunded: { label: 'Refunded', severity: 'secondary' },
    draft: { label: 'Draft', severity: 'secondary' },
    published: { label: 'Published', severity: 'success' },
    archived: { label: 'Archived', severity: 'secondary' },
  };

  transform(value: string | null | undefined): { label: string; severity: string } {
    if (!value) {
      return { label: '-', severity: 'secondary' };
    }

    const lowerValue = value.toLowerCase();
    return (
      this.statusConfig[lowerValue] ?? {
        label: value,
        severity: 'secondary',
      }
    );
  }
}

/**
 * Null Placeholder Pipe
 * Returns placeholder for null/undefined/empty values
 *
 * Usage:
 * ```html
 * {{ value | nullPlaceholder }}
 * {{ value | nullPlaceholder:'N/A' }}
 * ```
 */
@Pipe({
  name: 'nullPlaceholder',
  standalone: true,
})
export class NullPlaceholderPipe implements PipeTransform {
  transform(value: unknown, placeholder = '-'): unknown {
    if (value === null || value === undefined || value === '') {
      return placeholder;
    }
    return value;
  }
}

/**
 * Array Join Pipe
 * Joins array values with separator
 *
 * Usage:
 * ```html
 * {{ tags | join:', ' }}
 * ```
 */
@Pipe({
  name: 'join',
  standalone: true,
})
export class JoinPipe implements PipeTransform {
  transform(value: unknown[] | null | undefined, separator = ', '): string {
    if (!value || !Array.isArray(value)) {
      return '';
    }
    return value.join(separator);
  }
}

/**
 * Object Keys Pipe
 * Returns keys of an object
 *
 * Usage:
 * ```html
 * <div *ngFor="let key of object | keys">{{ key }}: {{ object[key] }}</div>
 * ```
 */
@Pipe({
  name: 'keys',
  standalone: true,
})
export class KeysPipe implements PipeTransform {
  transform(value: Record<string, unknown> | null | undefined): string[] {
    if (!value || typeof value !== 'object') {
      return [];
    }
    return Object.keys(value);
  }
}

/**
 * Object Values Pipe
 * Returns values of an object
 */
@Pipe({
  name: 'values',
  standalone: true,
})
export class ValuesPipe implements PipeTransform {
  transform(value: Record<string, unknown> | null | undefined): unknown[] {
    if (!value || typeof value !== 'object') {
      return [];
    }
    return Object.values(value);
  }
}
