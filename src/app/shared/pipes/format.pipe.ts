import { Pipe, PipeTransform } from '@angular/core';

/**
 * Currency Pipe with locale support
 */
@Pipe({
  name: 'formatCurrency',
  standalone: true,
})
export class FormatCurrencyPipe implements PipeTransform {
  transform(
    value: number | string | null | undefined,
    currency = 'USD',
    locale = 'en-US'
  ): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(numValue)) {
      return String(value);
    }

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(numValue);
  }
}

/**
 * Number formatting pipe
 */
@Pipe({
  name: 'formatNumber',
  standalone: true,
})
export class FormatNumberPipe implements PipeTransform {
  transform(
    value: number | string | null | undefined,
    decimals = 0,
    locale = 'en-US'
  ): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }

    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(numValue)) {
      return String(value);
    }

    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(numValue);
  }
}

/**
 * Date formatting pipe
 */
@Pipe({
  name: 'formatDate',
  standalone: true,
})
export class FormatDatePipe implements PipeTransform {
  transform(
    value: string | Date | null | undefined,
    format: 'short' | 'medium' | 'long' | 'full' = 'medium',
    locale = 'en-US'
  ): string {
    if (!value) {
      return '';
    }

    const date = value instanceof Date ? value : new Date(value);

    if (isNaN(date.getTime())) {
      return String(value);
    }

    const options: Intl.DateTimeFormatOptions = {
      short: { month: 'numeric', day: 'numeric', year: '2-digit' },
      medium: { month: 'short', day: 'numeric', year: 'numeric' },
      long: { month: 'long', day: 'numeric', year: 'numeric' },
      full: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
    }[format];

    return new Intl.DateTimeFormat(locale, options).format(date);
  }
}

/**
 * DateTime formatting pipe
 */
@Pipe({
  name: 'formatDateTime',
  standalone: true,
})
export class FormatDateTimePipe implements PipeTransform {
  transform(
    value: string | Date | null | undefined,
    format: 'short' | 'medium' | 'long' = 'medium',
    locale = 'en-US'
  ): string {
    if (!value) {
      return '';
    }

    const date = value instanceof Date ? value : new Date(value);

    if (isNaN(date.getTime())) {
      return String(value);
    }

    const dateOptions: Intl.DateTimeFormatOptions = {
      short: { month: 'numeric', day: 'numeric', year: '2-digit' },
      medium: { month: 'short', day: 'numeric', year: 'numeric' },
      long: { month: 'long', day: 'numeric', year: 'numeric' },
    }[format];

    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: '2-digit',
    };

    return new Intl.DateTimeFormat(locale, {
      ...dateOptions,
      ...timeOptions,
    }).format(date);
  }
}

/**
 * Time formatting pipe
 */
@Pipe({
  name: 'formatTime',
  standalone: true,
})
export class FormatTimePipe implements PipeTransform {
  transform(
    value: string | Date | null | undefined,
    format: '12h' | '24h' = '12h',
    locale = 'en-US'
  ): string {
    if (!value) {
      return '';
    }

    const date = value instanceof Date ? value : new Date(value);

    if (isNaN(date.getTime())) {
      return String(value);
    }

    return new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hour12: format === '12h',
    }).format(date);
  }
}

/**
 * Relative time pipe (e.g., "2 hours ago")
 */
@Pipe({
  name: 'relativeTime',
  standalone: true,
})
export class RelativeTimePipe implements PipeTransform {
  transform(value: string | Date | null | undefined, locale = 'en-US'): string {
    if (!value) {
      return '';
    }

    const date = value instanceof Date ? value : new Date(value);

    if (isNaN(date.getTime())) {
      return String(value);
    }

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

    if (diffSecs < 60) {
      return rtf.format(-diffSecs, 'second');
    } else if (diffMins < 60) {
      return rtf.format(-diffMins, 'minute');
    } else if (diffHours < 24) {
      return rtf.format(-diffHours, 'hour');
    } else if (diffDays < 30) {
      return rtf.format(-diffDays, 'day');
    } else if (diffDays < 365) {
      return rtf.format(-Math.floor(diffDays / 30), 'month');
    } else {
      return rtf.format(-Math.floor(diffDays / 365), 'year');
    }
  }
}

/**
 * File size formatting pipe
 */
@Pipe({
  name: 'fileSize',
  standalone: true,
})
export class FileSizePipe implements PipeTransform {
  transform(bytes: number | null | undefined, decimals = 2): string {
    if (bytes === null || bytes === undefined || bytes === 0) {
      return '0 Bytes';
    }

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
  }
}

/**
 * Truncate text pipe
 */
@Pipe({
  name: 'truncate',
  standalone: true,
})
export class TruncatePipe implements PipeTransform {
  transform(
    value: string | null | undefined,
    limit = 50,
    suffix = '...'
  ): string {
    if (!value) {
      return '';
    }

    if (value.length <= limit) {
      return value;
    }

    return value.substring(0, limit).trim() + suffix;
  }
}

/**
 * Highlight search term pipe
 */
@Pipe({
  name: 'highlight',
  standalone: true,
})
export class HighlightPipe implements PipeTransform {
  transform(
    value: string | null | undefined,
    searchTerm: string,
    highlightClass = 'highlight'
  ): string {
    if (!value || !searchTerm) {
      return value ?? '';
    }

    const regex = new RegExp(`(${this.escapeRegex(searchTerm)})`, 'gi');
    return value.replace(regex, `<span class="${highlightClass}">$1</span>`);
  }

  private escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

/**
 * Pluralize pipe
 */
@Pipe({
  name: 'pluralize',
  standalone: true,
})
export class PluralizePipe implements PipeTransform {
  transform(
    count: number,
    singular: string,
    plural?: string
  ): string {
    if (count === 1) {
      return `${count} ${singular}`;
    }
    return `${count} ${plural ?? singular + 's'}`;
  }
}

/**
 * Safe HTML pipe (use with caution)
 */
@Pipe({
  name: 'initials',
  standalone: true,
})
export class InitialsPipe implements PipeTransform {
  transform(value: string | null | undefined, maxChars = 2): string {
    if (!value) {
      return '';
    }

    return value
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase())
      .slice(0, maxChars)
      .join('');
  }
}
