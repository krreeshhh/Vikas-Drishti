'use client';

import React from 'react';
import { SourceType } from '../lib/api';
import { useLanguage } from './LanguageContext';
import { 
  Mic, 
  FileText, 
  Camera, 
  MessageSquare, 
  MessageCircle, 
  Users, 
  Mail, 
  UserCheck, 
  Share2, 
  Globe 
} from 'lucide-react';

interface SourceBadgeProps {
  source: SourceType;
}

export default function SourceBadge({ source }: SourceBadgeProps) {
  const { language } = useLanguage();

  // Multi-lingual dictionary for intake sources
  const labels: Record<SourceType, Record<'en' | 'ta' | 'hi', string>> = {
    voice: {
      en: 'Voice (Sim)',
      ta: 'குரல் (மாதிரி)',
      hi: 'आवाज (सिम)',
    },
    text: {
      en: 'Web Form',
      ta: 'இணைய படிவம்',
      hi: 'वेब फॉर्म',
    },
    photo: {
      en: 'Photo Intake',
      ta: 'புகைப்படம்',
      hi: 'फोटो इनटेक',
    },
    sms: {
      en: 'SMS (Sim)',
      ta: 'எஸ்எம்எஸ்',
      hi: 'एसएमएस (सिम)',
    },
    whatsapp: {
      en: 'WhatsApp (Sim)',
      ta: 'வாட்ஸ்அப் (மாதிரி)',
      hi: 'व्हाट्सएप (सिम)',
    },
    public_meeting: {
      en: 'Public Meeting',
      ta: 'பொதுக் கூட்டம்',
      hi: 'जनसभा',
    },
    letter: {
      en: 'Petition Letter',
      ta: 'மனு கடிதம்',
      hi: 'याचिका पत्र',
    },
    direct_representation: {
      en: 'Direct Rep',
      ta: 'நேரடி கோரிக்கை',
      hi: 'कार्यालय प्रतिनिधित्व',
    },
    social_media: {
      en: 'Social Media',
      ta: 'சமூக ஊடகம்',
      hi: 'सोशल मीडिया',
    },
    grievance_portal: {
      en: 'Gov Portal',
      ta: 'அரசு போர்டல்',
      hi: 'सरकारी पोर्टल',
    },
  };

  // High-contrast color configurations for both Light and Dark mode
  const config: Record<SourceType, { icon: any; bg: string; text: string; border: string }> = {
    voice: {
      icon: Mic,
      bg: 'bg-blue-100 dark:bg-blue-950/40',
      text: 'text-blue-800 dark:text-blue-300',
      border: 'border-blue-200 dark:border-blue-900/30',
    },
    text: {
      icon: FileText,
      bg: 'bg-slate-100 dark:bg-slate-800/40',
      text: 'text-slate-800 dark:text-slate-300',
      border: 'border-slate-200 dark:border-slate-700/50',
    },
    photo: {
      icon: Camera,
      bg: 'bg-purple-100 dark:bg-purple-950/40',
      text: 'text-purple-800 dark:text-purple-300',
      border: 'border-purple-200 dark:border-purple-900/30',
    },
    sms: {
      icon: MessageSquare,
      bg: 'bg-emerald-100 dark:bg-emerald-950/40',
      text: 'text-emerald-800 dark:text-emerald-300',
      border: 'border-emerald-200 dark:border-emerald-900/30',
    },
    whatsapp: {
      icon: MessageCircle,
      bg: 'bg-green-100 dark:bg-green-950/40',
      text: 'text-green-800 dark:text-green-300',
      border: 'border-green-200 dark:border-green-900/30',
    },
    public_meeting: {
      icon: Users,
      bg: 'bg-amber-100 dark:bg-amber-950/40',
      text: 'text-amber-900 dark:text-amber-300',
      border: 'border-amber-200 dark:border-amber-900/30',
    },
    letter: {
      icon: Mail,
      bg: 'bg-indigo-100 dark:bg-indigo-950/40',
      text: 'text-indigo-800 dark:text-indigo-300',
      border: 'border-indigo-200 dark:border-indigo-900/30',
    },
    direct_representation: {
      icon: UserCheck,
      bg: 'bg-cyan-100 dark:bg-cyan-950/40',
      text: 'text-cyan-800 dark:text-cyan-300',
      border: 'border-cyan-200 dark:border-cyan-900/30',
    },
    social_media: {
      icon: Share2,
      bg: 'bg-sky-100 dark:bg-sky-950/40',
      text: 'text-sky-850 dark:text-sky-300',
      border: 'border-sky-200 dark:border-sky-900/30',
    },
    grievance_portal: {
      icon: Globe,
      bg: 'bg-rose-100 dark:bg-rose-950/40',
      text: 'text-rose-800 dark:text-rose-300',
      border: 'border-rose-200 dark:border-rose-900/30',
    },
  };

  const current = config[source] || {
    icon: FileText,
    bg: 'bg-slate-100 dark:bg-slate-800/40',
    text: 'text-slate-800 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-700/50',
  };

  const label = labels[source]?.[language] || labels[source]?.en || source;
  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${current.bg} ${current.text} border ${current.border} select-none`}>
      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{label}</span>
    </span>
  );
}
