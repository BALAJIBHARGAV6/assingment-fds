'use client';

import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { ParseError } from '@/types';
import { formatErrorMessage, groupErrorsByRow } from '@/lib/csvParser';

interface ErrorDisplayProps {
  errors: ParseError[];
  onDismiss?: () => void;
}

export function ErrorDisplay({ errors, onDismiss }: ErrorDisplayProps) {
  if (errors.length === 0) return null;

  const headerErrors = errors.filter((e) => e.row === 0);
  const rowErrors = errors.filter((e) => e.row !== 0);
  const groupedErrors = groupErrorsByRow(rowErrors);

  const maxDisplayedErrors = 10;
  const displayedRowErrors = Array.from(groupedErrors.entries()).slice(0, maxDisplayedErrors);
  const remainingErrors = groupedErrors.size - maxDisplayedErrors;

  return (
    <Alert variant="destructive" className="relative">
      {onDismiss && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute right-2 top-2 h-6 w-6 p-0 hover:bg-red-200"
          onClick={onDismiss}
          aria-label="Dismiss errors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}

      <AlertCircle className="h-4 w-4" aria-hidden="true" />
      <AlertTitle className="mb-2">
        {headerErrors.length > 0 ? 'CSV Structure Error' : 'Validation Errors Found'}
      </AlertTitle>
      <AlertDescription>
        <div className="space-y-2" role="list" aria-label="List of validation errors">
          {headerErrors.map((error, index) => (
            <div
              key={`header-${index}`}
              className="rounded bg-red-100 p-2 text-sm"
              role="listitem"
            >
              {error.message}
            </div>
          ))}

          {displayedRowErrors.map(([rowNum, rowErrs]) => (
            <div
              key={`row-${rowNum}`}
              className="rounded bg-red-100 p-2 text-sm"
              role="listitem"
            >
              <span className="font-medium">Row {rowNum}:</span>
              <ul className="ml-4 mt-1 list-disc">
                {rowErrs.map((err, idx) => (
                  <li key={idx}>
                    <span className="font-medium">{err.field}</span> - {err.message}
                    {err.value && (
                      <span className="text-red-600"> (value: &quot;{err.value}&quot;)</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {remainingErrors > 0 && (
            <p className="text-sm italic">
              ... and {remainingErrors} more row{remainingErrors > 1 ? 's' : ''} with errors
            </p>
          )}
        </div>

        <p className="mt-3 text-sm">
          Please fix these issues and upload the file again.
        </p>
      </AlertDescription>
    </Alert>
  );
}
