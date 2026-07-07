'use client';

import React from 'react';
import { useLanguage } from './LanguageContext';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

interface QuotaPanelProps {
  scSpend: number;
  stSpend: number;
  scTarget?: number;
  stTarget?: number;
}

export default function QuotaPanel({
  scSpend,
  stSpend,
  scTarget = 75.0, // Rs. 75 Lakhs (15% of 5cr)
  stTarget = 37.5, // Rs. 37.5 Lakhs (7.5% of 5cr)
}: QuotaPanelProps) {
  const { t } = useLanguage();
  const scPercent = Math.min(100, (scSpend / scTarget) * 100);
  const stPercent = Math.min(100, (stSpend / stTarget) * 100);

  const scMet = scSpend >= scTarget;
  const stMet = stSpend >= stTarget;

  return (
    <div className="bg-card border border-border p-6 rounded-2xl shadow-xs flex flex-col justify-between select-none">
      <div>
        <h3 className="text-base font-bold font-heading text-text-primary mb-1">{t('quota.title')}</h3>
        <p className="text-xs text-text-secondary mb-6">{t('quota.sub')}</p>
      </div>

      <div className="space-y-6 font-sans">
        {/* SC Quota */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-text-primary">{t('quota.sc')}</span>
              {scMet ? (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-status-green bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded-sm">
                  <ShieldCheck className="w-3 h-3" /> {t('quota.met')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-status-amber bg-amber-50 dark:bg-amber-900/20 px-1.5 py-0.5 rounded-sm">
                  <ShieldAlert className="w-3 h-3" /> {t('quota.pending')}
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-text-primary">
              ₹{scSpend.toFixed(1)}L / ₹{scTarget.toFixed(1)}L ({scPercent.toFixed(0)}%)
            </span>
          </div>
          <div className="w-full bg-background border border-border rounded-full h-2.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${scMet ? 'bg-status-green' : 'bg-status-amber'}`}
              style={{ width: `${scPercent}%` }}
            />
          </div>
        </div>

        {/* ST Quota */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-text-primary">{t('quota.st')}</span>
              {stMet ? (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-status-green bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded-sm">
                  <ShieldCheck className="w-3 h-3" /> {t('quota.met')}
                </span>
              ) : (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-status-amber bg-amber-50 dark:bg-amber-900/20 px-1.5 py-0.5 rounded-sm">
                  <ShieldAlert className="w-3 h-3" /> {t('quota.pending')}
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-text-primary">
              ₹{stSpend.toFixed(1)}L / ₹{stTarget.toFixed(1)}L ({stPercent.toFixed(0)}%)
            </span>
          </div>
          <div className="w-full bg-background border border-border rounded-full h-2.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${stMet ? 'bg-status-green' : 'bg-status-amber'}`}
              style={{ width: `${stPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-[10px] text-text-secondary">
        <span>Yearly Budget Cap: ₹5.0 Crore</span>
        <span>Coimbatore MP Allocation</span>
      </div>
    </div>
  );
}
