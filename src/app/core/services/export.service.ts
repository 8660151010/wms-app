
import { Injectable } from '@angular/core';

export interface ExportColumn<T> {
  key: keyof T;
  header: string;
  formatter?: (value: T[keyof T] | undefined, row: T) => string | number;
}

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  exportToCsv<T>(
    data: T[],
    columns: ExportColumn<T>[],
    fileName: string
  ): void {

    if (!data || data.length === 0) {
      alert('No data available to export.');
      return;
    }

    const headers = columns.map(column =>
      this.escapeCsv(column.header)
    );

    const rows = data.map(row =>
      columns.map(column => {

        const value = row[column.key];

        const formattedValue = column.formatter
          ? column.formatter(value, row)
          : value;

        return this.escapeCsv(formattedValue);
      })
    );

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\r\n');

    // BOM helps Excel recognize UTF-8 correctly.
    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = this.normalizeFileName(fileName);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  private escapeCsv(value: unknown): string {

    let text = value == null ? '' : String(value);

    // Prevent spreadsheet formula injection.
    if (/^[\s]*[=+\-@\t\r]/.test(text)) {
      text = "'" + text;
    }

    // Escape double quotes and wrap values in quotes.
    return `"${text.replace(/"/g, '""')}"`;
  }

  private normalizeFileName(fileName: string): string {
    const safeName = fileName.replace(/[\\/:*?"<>|]/g, '_');

    return safeName.toLowerCase().endsWith('.csv')
      ? safeName
      : `${safeName}.csv`;
  }
}
