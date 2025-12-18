'use client';

import React, { useCallback, useState } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { validateFileSize, validateFileType } from '@/lib/validators';
import type { ParseError } from '@/types';

interface UploadSectionProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  hasData: boolean;
  fileName?: string;
  onClear: () => void;
}

export function UploadSection({
  onFileSelect,
  isLoading,
  hasData,
  fileName,
  onClear,
}: UploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setFileError(null);

      const typeValidation = validateFileType(file);
      if (!typeValidation.valid) {
        setFileError(typeValidation.error || 'Invalid file type');
        return;
      }

      const sizeValidation = validateFileSize(file.size);
      if (!sizeValidation.valid) {
        setFileError(sizeValidation.error || 'File too large');
        return;
      }

      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
      e.target.value = '';
    },
    [handleFile]
  );

  const handleClear = useCallback(() => {
    setFileError(null);
    onClear();
  }, [onClear]);

  if (hasData && fileName) {
    return (
      <Card className="group relative overflow-hidden border-0 bg-gradient-to-r from-emerald-500 to-teal-600 shadow-xl">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        <CardContent className="relative p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <CheckCircle className="h-7 w-7 text-white" aria-hidden="true" />
              </div>
              <div>
                <p className="text-lg font-bold text-white">Upload Successful!</p>
                <p className="text-sm font-medium text-white/80">{fileName}</p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleClear}
              className="border-0 bg-white/20 font-semibold text-white backdrop-blur-sm hover:bg-white/30"
              aria-label="Remove uploaded file and upload a new one"
            >
              <X className="mr-2 h-4 w-4" aria-hidden="true" />
              Upload New
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="group relative overflow-hidden border-0 bg-white shadow-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-indigo-50/30" />
      <CardContent className="relative p-8">
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload CSV file. Drag and drop or click to browse."
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              document.getElementById('csv-upload-input')?.click();
            }
          }}
          className={cn(
            'relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition-all duration-300',
            isDragging
              ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-lg shadow-indigo-100'
              : 'border-slate-200 bg-gradient-to-br from-slate-50/50 to-white hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-50',
            isLoading && 'pointer-events-none opacity-50',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2'
          )}
        >
          <input
            id="csv-upload-input"
            type="file"
            accept=".csv,text/csv,application/vnd.ms-excel"
            onChange={handleInputChange}
            className="sr-only"
            disabled={isLoading}
            aria-describedby={fileError ? 'upload-error' : undefined}
          />

          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="h-16 w-16 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-8 w-8 rounded-full bg-indigo-100" />
                </div>
              </div>
              <p className="text-sm font-medium text-slate-600">Processing your file...</p>
            </div>
          ) : (
            <>
              <div
                className={cn(
                  'mb-6 flex h-20 w-20 items-center justify-center rounded-2xl transition-all duration-300',
                  isDragging 
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200' 
                    : 'bg-gradient-to-br from-slate-100 to-slate-200 group-hover:from-indigo-100 group-hover:to-purple-100'
                )}
              >
                {isDragging ? (
                  <FileText className="h-10 w-10 text-white" aria-hidden="true" />
                ) : (
                  <Upload className="h-10 w-10 text-slate-400 transition-colors group-hover:text-indigo-500" aria-hidden="true" />
                )}
              </div>

              <p className="mb-2 text-center text-xl font-bold text-slate-800">
                {isDragging ? 'Drop your file here' : 'Drop your CSV file here'}
              </p>

              <p className="mb-6 text-center text-sm text-slate-500">or click to browse from your computer</p>

              <label htmlFor="csv-upload-input">
                <Button
                  type="button"
                  className="cursor-pointer bg-gradient-to-r from-indigo-600 to-purple-600 px-8 font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:shadow-xl hover:shadow-indigo-300"
                  onClick={() => document.getElementById('csv-upload-input')?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Select File
                </Button>
              </label>

              <div className="mt-8 flex items-center gap-6 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  .csv format
                </span>
                <span className="flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Max 5MB
                </span>
                <span className="flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  date, person, miles run
                </span>
              </div>
            </>
          )}
        </div>

        {fileError && (
          <div
            id="upload-error"
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700"
          >
            <X className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>{fileError}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
