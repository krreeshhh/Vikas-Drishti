'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { PipelineResult } from '../lib/api';
import { useLanguage } from './LanguageContext';
import { MapSkeleton } from './SkeletonLoaders';

// Dynamically load the Map with SSR disabled
const DynamicMapInner = dynamic(
  () => import('./HotspotMapInner'),
  { 
    ssr: false,
    loading: () => <MapSkeleton />
  }
);

interface HotspotMapProps {
  requests: PipelineResult[];
  topThreeIds: string[];
}

export default function HotspotMap({ requests, topThreeIds }: HotspotMapProps) {
  const { t } = useLanguage();

  return (
    <div className="bg-card border border-border rounded-2xl shadow-xs overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between bg-card select-none">
        <div>
          <h3 className="text-sm font-bold text-text-primary">{t('map.title')}</h3>
          <p className="text-[10px] text-text-secondary">{t('map.sub')}</p>
        </div>
        <div className="flex items-center gap-4 text-[10px] flex-shrink-0">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-status-green" />
            <span className="text-text-secondary font-medium">Eligible</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-status-amber" />
            <span className="text-text-secondary font-medium">Needs Scheme</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-status-red" />
            <span className="text-text-secondary font-medium">Blocked</span>
          </div>
        </div>
      </div>
      
      {/* Map component wrapper fills available height */}
      <div className="flex-1 min-h-[560px]">
        <DynamicMapInner requests={requests} topThreeIds={topThreeIds} />
      </div>
    </div>
  );
}
