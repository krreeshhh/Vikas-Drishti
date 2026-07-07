'use client';

import React from 'react';
import { useLanguage } from './LanguageContext';
import { IndianRupee, PieChart } from 'lucide-react';

interface FundPanelProps {
  utilized: number;
  total?: number;
  categoryDistribution: Record<string, number>;
}

export default function FundPanel({
  utilized,
  total = 500.0, // Rs. 500 Lakhs (5 Crore)
  categoryDistribution,
}: FundPanelProps) {
  const { t } = useLanguage();
  const remaining = Math.max(0, total - utilized);
  const percentUtilized = Math.min(100, (utilized / total) * 100);

  // Define some color classes for categories
  const catColors: Record<string, string> = {
    Water: 'bg-blue-500',
    Education: 'bg-indigo-500',
    Roads: 'bg-emerald-500',
    Health: 'bg-rose-500',
    Sanitation: 'bg-amber-500',
    Other: 'bg-slate-500',
  };

  const totalCatCount = Object.values(categoryDistribution).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-xs flex flex-col justify-between select-none">
      <div>
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-base font-bold font-heading text-text-primary">{t('fund.title')}</h3>
          <IndianRupee className="w-4 h-4 text-emerald-500" />
        </div>
        <p className="text-xs text-text-secondary mb-6">{t('fund.sub')}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 font-sans">
        <div className="bg-background border border-border p-3.5 rounded-xl">
          <span className="text-[10px] font-semibold text-text-secondary block mb-1">{t('fund.recommended')}</span>
          <span className="text-base font-bold text-text-primary">₹{utilized.toFixed(1)} Lakhs</span>
        </div>
        <div className="bg-background border border-border p-3.5 rounded-xl">
          <span className="text-[10px] font-semibold text-text-secondary block mb-1">{t('fund.balance')}</span>
          <span className="text-base font-bold text-status-green">₹{remaining.toFixed(1)} Lakhs</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 font-sans">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-bold text-text-primary">{t('fund.overall')}</span>
          <span className="text-xs font-bold text-text-primary">{percentUtilized.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-background border border-border rounded-full h-3 overflow-hidden">
          <div 
            className="h-full bg-emerald-600 rounded-full transition-all duration-500"
            style={{ width: `${percentUtilized}%` }}
          />
        </div>
      </div>

      {/* Category Breakdown list */}
      <div className="font-sans">
        <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary mb-3">
          <PieChart className="w-3.5 h-3.5" />
          <span>{t('fund.category_share')}</span>
        </div>
        
        <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
          {Object.entries(categoryDistribution).length === 0 ? (
            <p className="text-xs text-text-secondary">No projects approved yet.</p>
          ) : (
            Object.entries(categoryDistribution)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, count]) => {
                const catPercent = (count / totalCatCount) * 100;
                const color = catColors[cat] || 'bg-slate-400';
                return (
                  <div key={cat} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full ${color} flex-shrink-0`} />
                      <span className="text-text-primary truncate">{cat}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-text-secondary font-semibold">{count} works</span>
                      <span className="font-bold text-text-primary text-[10px]">{catPercent.toFixed(0)}%</span>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      </div>
    </div>
  );
}
