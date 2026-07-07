'use client';

import React from 'react';
import { useLanguage } from './LanguageContext';
import { CheckCircle2, XCircle } from 'lucide-react';

interface EligibilityBadgeProps {
  isEligible: boolean;
}

export default function EligibilityBadge({ isEligible }: EligibilityBadgeProps) {
  const { language } = useLanguage();

  const labels = {
    eligible: {
      en: 'Eligible (Passed Guidelines)',
      ta: 'தகுதியானது (நெறிமுறைகள் உட்பட்டது)',
      hi: 'योग्य (दिशानिर्देशानुसार)',
    },
    ineligible: {
      en: 'Ineligible / Blocked',
      ta: 'தகுதியற்றது / நிராகரிக்கப்பட்டது',
      hi: 'अयोग्य / अवरुद्ध',
    },
  };

  const label = isEligible ? labels.eligible[language] || labels.eligible.en : labels.ineligible[language] || labels.ineligible.en;

  if (isEligible) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-status-green border border-green-200 dark:border-green-800 select-none">
        <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-status-red border border-red-200 dark:border-red-800 select-none">
      <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{label}</span>
    </span>
  );
}
