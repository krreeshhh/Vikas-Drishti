'use client';

import React from 'react';

export function KpiCardSkeleton() {
  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-xs flex flex-col justify-between select-none">
      <div className="flex items-center justify-between mb-4">
        <div className="w-24 h-4 bg-background border border-border rounded-md skeleton-shimmer" />
        <div className="w-10 h-10 bg-background border border-border rounded-xl skeleton-shimmer" />
      </div>
      <div>
        <div className="w-32 h-8 bg-background border border-border rounded-md skeleton-shimmer mb-3" />
        <div className="w-20 h-3 bg-background border border-border rounded-md skeleton-shimmer" />
      </div>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-xs select-none space-y-4">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div className="w-48 h-5 bg-background border border-border rounded-md skeleton-shimmer" />
        <div className="w-24 h-8 bg-background border border-border rounded-lg skeleton-shimmer" />
      </div>
      
      <div className="space-y-3.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
            <div className="space-y-2 flex-1">
              <div className="w-3/4 h-4 bg-background border border-border rounded-md skeleton-shimmer" />
              <div className="w-1/2 h-3 bg-background border border-border rounded-md skeleton-shimmer" />
            </div>
            <div className="flex items-center gap-4">
              <div className="w-16 h-4 bg-background border border-border rounded-md skeleton-shimmer" />
              <div className="w-12 h-6 bg-background border border-border rounded-full skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MapSkeleton() {
  return (
    <div className="bg-card border border-border rounded-2xl shadow-xs overflow-hidden select-none">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="w-36 h-4 bg-background border border-border rounded-md skeleton-shimmer" />
        <div className="w-20 h-3 bg-background border border-border rounded-md skeleton-shimmer" />
      </div>
      <div className="h-[560px] w-full bg-background skeleton-shimmer flex items-center justify-center">
        <span className="text-xs text-text-secondary font-medium">Loading Map Tiles and Constituency Geolocation...</span>
      </div>
    </div>
  );
}
