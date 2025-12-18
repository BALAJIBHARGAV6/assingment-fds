'use client';

import React from 'react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-6">
      <div className="container mx-auto px-6 text-center">
        <p className="text-sm text-slate-500">
          &copy; {new Date().getFullYear()} CSV Runner Dashboard
        </p>
      </div>
    </footer>
  );
}
