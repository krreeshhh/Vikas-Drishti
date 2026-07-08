'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from './LanguageContext';
import { useSidebar } from './SidebarContext';
import { FileText, ArrowLeft, LogOut, ShieldAlert, X } from 'lucide-react';

export default function CitizenSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const { isOpen, close } = useSidebar();

  const menuItems = [
    { name: t('nav.submit'), href: '/submit', icon: FileText },
    { name: 'Return to Roles Picker', href: '/', icon: ArrowLeft },
  ];

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden cursor-pointer transition-opacity duration-300"
          onClick={close}
        />
      )}

      {/* Sidebar Panel */}
      <aside className={`fixed inset-y-0 left-0 w-64 bg-card text-text-primary flex flex-col border-r border-border select-none z-50 h-screen transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Logo Area */}
        <a href="/"> 
          <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-lg border border-emerald-400">
              ना
            </div>
            <div>
              <h1 className="font-heading text-lg font-bold tracking-tight text-text-primary leading-tight">विकास दृष्टि | Vikas Drishti</h1>
              <p className="text-xs text-text-secondary font-sans">Citizen Portal</p>
            </div>
          </div>
          {/* Close button - mobile only */}
          <button 
            type="button"
            onClick={close}
            className="lg:hidden p-1.5 hover:bg-background text-text-secondary hover:text-text-primary rounded-lg border border-border transition cursor-pointer"
            title="Close Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        </a>

        {/* Profile Area (Citizen Specific) */}
        <div className="p-4 border-b border-border bg-background/50 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-800 dark:text-emerald-300 font-bold text-sm flex-shrink-0">
            CIT
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-text-primary truncate">Public Submitter</p>
            <p className="text-[10px] text-text-secondary font-sans truncate">Citizen Access Mode</p>
          </div>
        </div>

        {/* Nav Menu */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={close}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs font-semibold'
                    : 'text-text-secondary hover:bg-background hover:text-text-primary'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Notice Footer (Citizen Specific) */}
        <div className="px-6 py-4 mx-4 mb-2 bg-background border border-border rounded-lg text-[11px] text-text-secondary space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-450 font-semibold mb-1">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>PUBLIC CIVIC WORKSPACE</span>
          </div>
          <p className="leading-normal">
            Submit local infrastructure petitions directly to your MP's pipeline for guideline audit evaluation.
          </p>
        </div>

        {/* Log Out Section (Citizen redirects to Landing Page) */}
        <div className="p-4 border-t border-border bg-background/30 flex flex-col">
          <button 
            onClick={() => {
              close();
              router.push('/');
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition cursor-pointer border border-transparent hover:border-red-200 dark:hover:border-red-900/30"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span>Exit Workspace</span>
          </button>
        </div>
      </aside>
    </>
  );
}
