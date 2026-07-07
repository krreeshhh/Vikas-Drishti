'use client';

import React, { useEffect, useState } from 'react';
import { useTheme } from './ThemeContext';

interface KpiCardProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: any;
  subtext: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export default function KpiCard({
  title,
  value,
  prefix = '',
  suffix = '',
  icon: Icon,
  subtext,
  trend,
}: KpiCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (end === 0) {
      setDisplayValue(0);
      return;
    }

    const duration = 800; // ms
    const increment = end / (duration / 16); // 16ms per frame (~60fps)
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setDisplayValue(end);
      } else {
        setDisplayValue(Math.floor(start * 100) / 100);
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  const formattedValue = Number.isInteger(value) || value % 1 === 0
    ? displayValue.toLocaleString(undefined, { maximumFractionDigits: 0 })
    : displayValue.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 });

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-xs flex flex-col justify-between select-none hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-text-secondary">{title}</span>
        <div className="p-3 bg-background border border-border rounded-xl text-primary">
          <Icon className="w-5 h-5 flex-shrink-0" />
        </div>
      </div>
      
      <div>
        <div className="text-3xl font-bold font-heading text-text-primary tracking-tight">
          {prefix}
          {formattedValue}
          {suffix}
        </div>
        
        <div className="flex items-center gap-2 mt-2">
          {trend && (
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-sm ${
              trend.isPositive 
                ? 'bg-green-50 dark:bg-green-900/20 text-status-green' 
                : 'bg-red-50 dark:bg-red-900/20 text-status-red'
            }`}>
              {trend.isPositive ? '+' : ''}{trend.value}%
            </span>
          )}
          <span className="text-xs text-text-secondary">{subtext}</span>
        </div>
      </div>
    </div>
  );
}
