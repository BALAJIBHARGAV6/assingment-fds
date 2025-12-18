import { z } from 'zod';
import { parse, isValid } from 'date-fns';

const dateFormats = [
  'yyyy-MM-dd',
  'MM/dd/yyyy',
  'dd/MM/yyyy',
  'MM-dd-yyyy',
  'dd-MM-yyyy',
  'yyyy/MM/dd',
  'M/d/yyyy',
  'd/M/yyyy',
  'M-d-yyyy',
  'd-M-yyyy',
];

export function parseDate(dateString: string): Date | null {
  if (!dateString || typeof dateString !== 'string') {
    return null;
  }

  const trimmed = dateString.trim();

  const directParse = new Date(trimmed);
  if (isValid(directParse) && !isNaN(directParse.getTime())) {
    return directParse;
  }

  for (const format of dateFormats) {
    try {
      const parsed = parse(trimmed, format, new Date());
      if (isValid(parsed)) {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function validateMiles(value: string): { valid: boolean; miles: number; error?: string } {
  if (!value || typeof value !== 'string') {
    return { valid: false, miles: 0, error: 'Miles value is required' };
  }

  const trimmed = value.trim();
  const miles = parseFloat(trimmed);

  if (isNaN(miles)) {
    return { valid: false, miles: 0, error: `"${trimmed}" is not a valid number` };
  }

  if (miles <= 0) {
    return { valid: false, miles: 0, error: `Miles must be positive (got ${miles})` };
  }

  if (!isFinite(miles)) {
    return { valid: false, miles: 0, error: 'Miles value is not finite' };
  }

  return { valid: true, miles };
}

export function validatePerson(value: string): { valid: boolean; person: string; error?: string } {
  if (!value || typeof value !== 'string') {
    return { valid: false, person: '', error: 'Person name is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { valid: false, person: '', error: 'Person name cannot be empty' };
  }

  return { valid: true, person: trimmed };
}

export const runRecordSchema = z.object({
  date: z.date(),
  person: z.string().min(1),
  miles: z.number().positive(),
});

export const REQUIRED_HEADERS = ['date', 'person', 'miles run'];

export function normalizeHeaders(headers: string[]): Map<string, string> {
  const normalized = new Map<string, string>();
  
  headers.forEach((header) => {
    const lower = header.toLowerCase().trim();
    normalized.set(lower, header);
  });

  return normalized;
}

export function validateHeaders(headers: string[]): { valid: boolean; missing: string[] } {
  const normalized = normalizeHeaders(headers);
  const missing: string[] = [];

  REQUIRED_HEADERS.forEach((required) => {
    if (!normalized.has(required)) {
      missing.push(required);
    }
  });

  return {
    valid: missing.length === 0,
    missing,
  };
}

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function validateFileSize(size: number): { valid: boolean; error?: string } {
  if (size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size (${(size / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed size (5MB)`,
    };
  }
  return { valid: true };
}

export function validateFileType(file: File): { valid: boolean; error?: string } {
  const validTypes = ['text/csv', 'application/vnd.ms-excel', 'text/plain'];
  const validExtensions = ['.csv'];

  const hasValidExtension = validExtensions.some((ext) =>
    file.name.toLowerCase().endsWith(ext)
  );

  if (!hasValidExtension) {
    return {
      valid: false,
      error: 'Please upload a .csv file',
    };
  }

  if (file.type && !validTypes.includes(file.type) && file.type !== '') {
    return {
      valid: false,
      error: `Invalid file type: ${file.type}. Please upload a CSV file.`,
    };
  }

  return { valid: true };
}
