'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { PipelineResult } from '../lib/api';
import { useLanguage } from './LanguageContext';
import SourceBadge from './SourceBadge';
import { ArrowRight, Users, AlertCircle } from 'lucide-react';

interface RankedListProps {
  requests: PipelineResult[];
}

export default function RankedList({ requests }: RankedListProps) {
  const { language, t } = useLanguage();

  if (requests.length === 0) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center select-none">
        <AlertCircle className="w-8 h-8 text-text-secondary mx-auto mb-3" />
        <p className="text-sm font-semibold text-text-primary">No requests found</p>
        <p className="text-xs text-text-secondary mt-1">Try changing the district filter or submit a new petition.</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-border select-none flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-text-primary font-heading">{t('list.title')}</h3>
          <p className="text-[10px] text-text-secondary mt-0.5">{t('list.sub')}</p>
        </div>
        <span className="text-xs font-bold text-text-secondary bg-background px-2.5 py-1 border border-border rounded-md">
          {t('list.total')}: {requests.length}
        </span>
      </div>

      {/* Desktop Column Headings (Hidden on Mobile) */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-3 bg-background border-b border-border text-[10px] font-bold text-text-secondary uppercase select-none">
        <div className="col-span-1">{t('list.cols.rank')}</div>
        <div className="col-span-1">ID</div>
        <div className="col-span-4">{t('list.cols.project')}</div>
        <div className="col-span-2">{t('list.cols.location')}</div>
        <div className="col-span-2">{t('list.cols.source')}</div>
        <div className="col-span-1 text-right">{t('list.cols.cost')}</div>
        <div className="col-span-1 text-center">{t('list.cols.score')}</div>
      </div>

      {/* List Body with Framer Motion Layout animations */}
      <div className="divide-y divide-border/50">
        <AnimatePresence mode="popLayout">
          {requests.map((req, index) => {
            const isEligible = req.rules_verdict.is_eligible;
            const rank = index + 1;
            
            return (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 260, 
                  damping: 25,
                  layout: { duration: 0.4 }
                }}
                className={`group p-5 lg:px-6 lg:py-4 transition hover:bg-slate-50/50 dark:hover:bg-slate-800/20 ${
                  !isEligible ? 'opacity-70 bg-red-50/10 dark:bg-red-900/5' : ''
                }`}
              >
                {/* Desktop Layout */}
                <div className="hidden lg:grid lg:grid-cols-12 gap-4 items-center">
                  {/* Rank */}
                  <div className="col-span-1 flex items-center">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                      rank <= 3 && isEligible
                        ? 'bg-status-green/10 text-status-green border border-status-green/30 font-extrabold'
                        : 'bg-background border border-border text-text-secondary'
                    }`}>
                      {rank}
                    </span>
                  </div>
                  
                  {/* ID */}
                  <div className="col-span-1 font-bold text-xs text-text-secondary">
                    {req.id}
                  </div>
                  
                  {/* Summary & Category */}
                  <div className="col-span-4 min-w-0 pr-4">
                    <h4 className="font-heading font-semibold text-sm text-text-primary truncate group-hover:text-primary transition">
                      {language === 'ta' ? req.extraction.summary_ta : language === 'hi' ? req.extraction.summary_hi : req.extraction.summary_en}
                    </h4>
                    <div className="flex items-center gap-3 mt-1 text-[10px] text-text-secondary">
                      <span className="font-semibold text-text-primary px-1.5 py-0.5 bg-background border border-border rounded-sm">
                        {req.extraction.project_category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {req.extraction.people_affected.toLocaleString()} {t('list.beneficiaries')}
                      </span>
                      {req.extraction.sc_st_focus && (
                        <span className="text-orange-600 dark:text-orange-400 font-bold uppercase text-[9px] tracking-wider">
                          {t('list.sc_st_target')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Location */}
                  <div className="col-span-2">
                    <span className="text-xs font-semibold text-text-primary">{req.location}</span>
                    <span className="text-[10px] text-text-secondary block mt-0.5">{req.district}</span>
                  </div>

                  {/* Source */}
                  <div className="col-span-2">
                    <SourceBadge source={req.source_type} />
                  </div>

                  {/* Cost */}
                  <div className="col-span-1 text-right font-sans font-bold text-xs text-text-primary">
                    ₹{req.extraction.cost_estimate.toFixed(1)}L
                  </div>

                  {/* Score & View details */}
                  <div className="col-span-1 flex items-center justify-center gap-2">
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isEligible
                        ? 'bg-status-green/10 text-status-green font-extrabold border border-status-green/30'
                        : 'bg-status-red/10 text-status-red border border-status-red/30'
                    }`}>
                      {isEligible ? Math.round(req.ranking_info.score) : '✕'}
                    </span>
                    <Link
                      href={`/request/${req.id}`}
                      className="opacity-0 group-hover:opacity-100 transition p-1 hover:bg-background border border-border rounded-md text-text-secondary hover:text-text-primary"
                      title={t('list.trace')}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Mobile / Tablet Card Layout (Reflows on Small Screens) */}
                <div className="lg:hidden space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                        rank <= 3 && isEligible
                          ? 'bg-status-green/10 text-status-green font-extrabold border border-status-green/30'
                          : 'bg-background border border-border text-text-secondary'
                      }`}>
                        {rank}
                      </span>
                      <span className="text-xs font-bold text-text-secondary">{req.id}</span>
                    </div>
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isEligible
                        ? 'bg-status-green/10 text-status-green font-extrabold border border-status-green/30'
                        : 'bg-status-red/10 text-status-red border border-status-red/30'
                    }`}>
                      {isEligible ? Math.round(req.ranking_info.score) : '✕'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-heading font-semibold text-sm text-text-primary leading-snug">
                      {language === 'ta' ? req.extraction.summary_ta : language === 'hi' ? req.extraction.summary_hi : req.extraction.summary_en}
                    </h4>
                    {language !== 'en' && (
                      <p className="text-xs text-text-secondary mt-1">
                        {req.extraction.summary_en}
                      </p>
                    )}
                  </div>

                  {/* Labeled key-value grid for mobile responsiveness */}
                  <div className="grid grid-cols-2 gap-2 text-xs border-t border-border/50 pt-2.5">
                    <div>
                      <span className="text-[10px] text-text-secondary block font-semibold uppercase">{t('list.cols.location')}</span>
                      <span className="font-semibold text-text-primary">{req.location}, {req.district}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-text-secondary block font-semibold uppercase">{t('list.cols.source')}</span>
                      <SourceBadge source={req.source_type} />
                    </div>
                    <div>
                      <span className="text-[10px] text-text-secondary block font-semibold uppercase">{t('list.cols.cost')}</span>
                      <span className="font-bold text-text-primary">₹{req.extraction.cost_estimate.toFixed(1)} Lakhs</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-text-secondary block font-semibold uppercase">{t('list.beneficiaries')}</span>
                      <span className="font-semibold text-text-primary">{req.extraction.people_affected.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/40 pt-2.5 text-xs">
                    <span className="font-semibold text-text-primary px-1.5 py-0.5 bg-background border border-border rounded-sm">
                      {req.extraction.project_category}
                    </span>
                    <Link
                      href={`/request/${req.id}`}
                      className="text-primary hover:underline font-bold flex items-center gap-1"
                    >
                      <span>{t('list.trace')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
