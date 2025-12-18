'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  variant?: 'default' | 'gradient';
}

const iconGradients = [
  'from-indigo-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-pink-500 to-rose-600',
];

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
  variant = 'default',
}: StatCardProps) {
  const gradientIndex = title.length % iconGradients.length;
  
  return (
    <Card 
      className={cn(
        'group relative overflow-hidden border-0 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl',
        className
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-100/50 to-purple-100/50 blur-2xl transition-all duration-500 group-hover:scale-150" />
      
      <CardContent className="relative p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              {title}
            </p>
            <p className="text-4xl font-extrabold tracking-tight text-slate-900">
              {value}
            </p>
            {subtitle && (
              <p className="text-sm font-medium text-slate-500">{subtitle}</p>
            )}
            {trend && (
              <div
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
                  trend.isPositive 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : 'bg-rose-100 text-rose-700'
                )}
              >
                <span aria-label={trend.isPositive ? 'Increased by' : 'Decreased by'}>
                  {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                </span>
                <span className="font-medium opacity-70">vs avg</span>
              </div>
            )}
          </div>
          {Icon && (
            <div className={cn(
              'flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br shadow-lg transition-transform duration-300 group-hover:scale-110',
              iconGradients[gradientIndex]
            )}>
              <Icon className="h-7 w-7 text-white" aria-hidden="true" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
