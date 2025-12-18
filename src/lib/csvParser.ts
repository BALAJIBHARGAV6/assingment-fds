import Papa from 'papaparse';
import type { RunRecord, RawCSVRow, ParseError, ParseResult } from '@/types';
import {
  parseDate,
  validateMiles,
  validatePerson,
  validateHeaders,
  normalizeHeaders,
} from './validators';

export function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    const errors: ParseError[] = [];
    const data: RunRecord[] = [];
    let totalRows = 0;

    Papa.parse<RawCSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.toLowerCase().trim(),
      complete: (results) => {
        const headers = results.meta.fields || [];
        const headerValidation = validateHeaders(headers);

        if (!headerValidation.valid) {
          errors.push({
            row: 0,
            field: 'headers',
            message: `Missing required columns: ${headerValidation.missing.join(', ')}`,
          });
          resolve({ data: [], errors, totalRows: 0, validRows: 0 });
          return;
        }

        const normalizedHeaders = normalizeHeaders(headers);
        totalRows = results.data.length;

        results.data.forEach((row, index) => {
          const rowNumber = index + 2;

          const dateKey = normalizedHeaders.get('date') || 'date';
          const personKey = normalizedHeaders.get('person') || 'person';
          const milesKey = normalizedHeaders.get('miles run') || 'miles run';

          const dateValue = row[dateKey as keyof RawCSVRow] as string;
          const personValue = row[personKey as keyof RawCSVRow] as string;
          const milesValue = row[milesKey as keyof RawCSVRow] as string;

          if (!dateValue && !personValue && !milesValue) {
            return;
          }

          const rowErrors: ParseError[] = [];

          const parsedDate = parseDate(dateValue);
          if (!parsedDate) {
            rowErrors.push({
              row: rowNumber,
              field: 'date',
              message: `Invalid date format`,
              value: dateValue || '(empty)',
            });
          }

          const personValidation = validatePerson(personValue);
          if (!personValidation.valid) {
            rowErrors.push({
              row: rowNumber,
              field: 'person',
              message: personValidation.error || 'Invalid person',
              value: personValue || '(empty)',
            });
          }

          const milesValidation = validateMiles(milesValue);
          if (!milesValidation.valid) {
            rowErrors.push({
              row: rowNumber,
              field: 'miles run',
              message: milesValidation.error || 'Invalid miles',
              value: milesValue || '(empty)',
            });
          }

          if (rowErrors.length > 0) {
            errors.push(...rowErrors);
          } else {
            data.push({
              date: parsedDate!,
              person: personValidation.person,
              miles: milesValidation.miles,
              originalRow: rowNumber,
            });
          }
        });

        data.sort((a, b) => a.date.getTime() - b.date.getTime());

        resolve({
          data,
          errors,
          totalRows,
          validRows: data.length,
        });
      },
      error: (error) => {
        errors.push({
          row: 0,
          field: 'file',
          message: `Failed to parse CSV: ${error.message}`,
        });
        resolve({ data: [], errors, totalRows: 0, validRows: 0 });
      },
    });
  });
}

export function groupErrorsByRow(errors: ParseError[]): Map<number, ParseError[]> {
  const grouped = new Map<number, ParseError[]>();

  errors.forEach((error) => {
    const existing = grouped.get(error.row) || [];
    existing.push(error);
    grouped.set(error.row, existing);
  });

  return grouped;
}

export function formatErrorMessage(error: ParseError): string {
  if (error.row === 0) {
    return error.message;
  }
  return `Row ${error.row}: ${error.field} - ${error.message}${error.value ? ` (value: "${error.value}")` : ''}`;
}
