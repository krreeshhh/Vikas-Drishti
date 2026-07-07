'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, User, LayoutDashboard, Building, Globe, Sun, Moon } from 'lucide-react';
import { useTheme } from '../components/ThemeContext';
import { useLanguage } from '../components/LanguageContext';

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between select-none">
      {/* Accent Strip */}
      <div className="tricolor-stripe" />

      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary text-slate-100 flex items-center justify-center font-bold border border-orange-400">
            से
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight text-text-primary leading-tight">सेतु | Setu</h1>
            <p className="text-[10px] text-text-secondary font-sans uppercase tracking-wider font-semibold">Digital Constituency Platform</p>
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center gap-3">
          {/* Language Selector Dropdown */}
          <div className="flex items-center gap-1.5 bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary">
            <Globe className="w-4 h-4 text-orange-500" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="bg-background border-none outline-none font-sans font-semibold pr-1 text-text-primary cursor-pointer"
            >
              <option value="en" className="bg-card text-text-primary">English</option>
              <option value="ta" className="bg-card text-text-primary">தமிழ்</option>
              <option value="hi" className="bg-card text-text-primary">हिंदी</option>
            </select>
          </div>

          {/* Theme Control Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 border border-border bg-background hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-text-primary transition cursor-pointer flex items-center justify-center"
            title={theme === 'light' ? 'Toggle Dark Mode' : 'Toggle Light Mode'}
          >
            {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
          </button>
        </div>
      </header>

      {/* Main Role Selection Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 md:py-20 flex flex-col items-center justify-center">
        {/* Portal Emblem */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-primary-glow flex items-center justify-center border-2 border-primary/20 text-primary mb-4">
            <Building className="w-8 h-8" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-900 mb-3">
            {t('landing.tag')}
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold font-heading text-text-primary tracking-tight max-w-xl leading-tight">
            {t('landing.title')}
          </h2>
          <p className="text-sm md:text-base text-text-secondary mt-3 max-w-2xl leading-relaxed">
            {t('landing.desc')}
          </p>
        </div>

        {/* Roles Grid */}
        <div className="grid md:grid-cols-2 gap-6 w-full max-w-4xl mt-10">
          {/* MP Office Card */}
          <div className="bg-card border border-border rounded-2xl p-8 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-heading text-text-primary">{t('landing.staff_card.title')}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {t('landing.staff_card.desc')}
              </p>
            </div>
            
            <div className="mt-8 pt-4 border-t border-border/50">
              <Link 
                href="/dashboard" 
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-dark transition shadow-xs"
              >
                <span>{t('landing.staff_card.btn')}</span>
              </Link>
              <span className="block text-[10px] text-center text-text-secondary mt-2.5 font-medium">
                {t('landing.staff_card.footer')}
              </span>
            </div>
          </div>

          {/* Citizen Card */}
          <div className="bg-card border border-border rounded-2xl p-8 flex flex-col justify-between hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 flex items-center justify-center text-green-600 dark:text-green-400">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold font-heading text-text-primary">{t('landing.citizen_card.title')}</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {t('landing.citizen_card.desc')}
              </p>
            </div>
            
            <div className="mt-8 pt-4 border-t border-border/50">
              <Link 
                href="/submit" 
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 border border-slate-200 hover:border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-bold transition shadow-xs cursor-pointer"
              >
                <span>{t('landing.citizen_card.btn')}</span>
              </Link>
              <span className="block text-[10px] text-center text-text-secondary mt-2.5 font-medium">
                {t('landing.citizen_card.footer')}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-border bg-card/50 text-center text-xs text-text-secondary select-none">
        <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 Setu. National Informatics Simulation.</span>
          <div className="flex items-center gap-1.5 text-orange-500 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('disclaimer.title')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
