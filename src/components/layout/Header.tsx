'use client';

import React from 'react';
import { Activity, Sparkles } from 'lucide-react';

export function Header() {
  return (
    <header className="relative overflow-hidden border-b border-white/10 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
      <div className="container relative mx-auto flex h-20 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-75 blur-sm" />
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-700 shadow-lg">
              <Activity className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
          </div>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
              Runner Dashboard
              <Sparkles className="h-5 w-5 text-amber-400" aria-hidden="true" />
            </h1>
            <p className="text-sm font-medium text-indigo-300/80">
              Analytics & Insights for Your Running Data
            </p>
          </div>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <div className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 backdrop-blur-sm">
            <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-sm font-medium text-emerald-400">Ready to analyze</span>
          </div>
        </div>
      </div>
    </header>
  );
}
