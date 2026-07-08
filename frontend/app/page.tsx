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
    <div className="min-h-screen md:h-screen md:overflow-hidden bg-background flex flex-col justify-between select-none">
      {/* Accent Strip */}
      <div className="tricolor-stripe" />

      {/* Header */}
      <header className="px-6 py-2.5 md:py-3 flex items-center justify-between border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary text-slate-100 flex items-center justify-center font-bold border border-orange-400">
            वि
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-tight text-text-primary leading-tight">विकास दृष्टि | Vikas Drishti</h1>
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
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-4 md:py-6 flex flex-col items-center justify-center">
        {/* Portal Emblem */}
        <div className="mb-4 md:mb-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-primary-glow flex items-center justify-center border-2 border-primary/20 text-primary mb-2 md:mb-3">
            <Building className="w-6 h-6 md:w-7 md:h-7" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] md:text-xs font-bold bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-900 mb-2">
            {t('landing.tag')}
          </span>
          <h2 className="text-2xl md:text-3xl font-extrabold font-heading text-text-primary tracking-tight max-w-xl leading-tight">
            {t('landing.title')}
          </h2>
          <p className="text-xs md:text-sm text-text-secondary mt-2 max-w-xl leading-relaxed">
            {t('landing.desc')}
          </p>
        </div>

        {/* Roles Grid */}
        <div className="grid md:grid-cols-2 gap-5 w-full max-w-3xl mt-6">
          {/* MP Office Card */}
          <div className="bg-card border border-border rounded-xl p-5 md:p-6 flex flex-col justify-between hover:shadow-md transition-all duration-300 group hover:-translate-y-0.5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold font-heading text-text-primary">{t('landing.staff_card.title')}</h3>
              <p className="text-xs md:text-sm text-text-secondary leading-normal">
                {t('landing.staff_card.desc')}
              </p>
            </div>
            
            <div className="mt-4 pt-3 border-t border-border/50">
              <Link 
                href="/dashboard" 
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition shadow-xs cursor-pointer text-xs md:text-sm"
              >
                <span>{t('landing.staff_card.btn')}</span>
              </Link>
              <span className="block text-[10px] text-center text-text-secondary mt-2 font-medium">
                {t('landing.staff_card.footer')}
              </span>
            </div>
          </div>

          {/* Citizen Card */}
          <div className="bg-card border border-border rounded-xl p-5 md:p-6 flex flex-col justify-between hover:shadow-md transition-all duration-300 group hover:-translate-y-0.5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 flex items-center justify-center text-green-600 dark:text-green-400">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold font-heading text-text-primary">{t('landing.citizen_card.title')}</h3>
              <p className="text-xs md:text-sm text-text-secondary leading-normal">
                {t('landing.citizen_card.desc')}
              </p>
            </div>
            
            <div className="mt-4 pt-3 border-t border-border/50">
              <Link 
                href="/submit" 
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg font-bold transition shadow-xs cursor-pointer text-xs md:text-sm"
              >
                <span>{t('landing.citizen_card.btn')}</span>
              </Link>
              <span className="block text-[10px] text-center text-text-secondary mt-2 font-medium">
                {t('landing.citizen_card.footer')}
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-3 border-t border-border bg-card/50 text-center text-xs text-text-secondary select-none">
        <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 Vikas Drishti. National Informatics Simulation.</span>
          <div className="flex items-center gap-1.5 text-orange-500 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>{t('disclaimer.title')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
