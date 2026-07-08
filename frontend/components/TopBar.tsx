'use client';

import React from 'react';
import { useTheme } from './ThemeContext';
import { useLanguage, Language } from './LanguageContext';
import { useSidebar } from './SidebarContext';
import { Sun, Moon, MapPin, Building, Globe, Menu } from 'lucide-react';

interface TopBarProps {
  title: string; // fallback if needed
  selectedDistrict: string;
  onDistrictChange?: (district: string) => void;
}

export default function TopBar({ title, selectedDistrict, onDistrictChange }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { open } = useSidebar();

  const districtLabels: Record<string, Record<'en' | 'ta' | 'hi', string>> = {
    '': {
      en: 'All Districts (Tamil Nadu)',
      ta: 'அனைத்து மாவட்டங்கள் (தமிழ்நாடு)',
      hi: 'सभी जिले (तमिलनाडु)',
    },
    Coimbatore: {
      en: 'Coimbatore Constituency',
      ta: 'கோயம்புத்தூர் தொகுதி',
      hi: 'कोयंबटूर निर्वाचन क्षेत्र',
    },
    Salem: {
      en: 'Salem Constituency',
      ta: 'சேலம் தொகுதி',
      hi: 'सलेम निर्वाचन क्षेत्र',
    },
    Madurai: {
      en: 'Madurai Constituency',
      ta: 'மதுரை தொகுதி',
      hi: 'मदुरै निर्वाचन क्षेत्र',
    },
    Tiruchirappalli: {
      en: 'Tiruchirappalli Constituency',
      ta: 'திருச்சிராப்பள்ளி தொகுதி',
      hi: 'तिरुचिरापल्ली निर्वाचन क्षेत्र',
    },
    Tirunelveli: {
      en: 'Tirunelveli Constituency',
      ta: 'திருநெல்வேலி தொகுதி',
      hi: 'திருநெல்வேலி மாவட்டங்கள்',
    },
    Thanjavur: {
      en: 'Thanjavur Constituency',
      ta: 'தஞ்சாவூர் தொகுதி',
      hi: 'तंजावुर निर्वाचन क्षेत्र',
    },
    Erode: {
      en: 'Erode Constituency',
      ta: 'ஈரோடு தொகுதி',
      hi: 'இரோடு निर्वाचन क्षेत्र',
    },
    Vellore: {
      en: 'Vellore Constituency',
      ta: 'வேலூர் தொகுதி',
      hi: 'वेल्लोर निर्वाचन क्षेत्र',
    },
  };

  const districts = Object.keys(districtLabels).map((key) => ({
    value: key,
    label: districtLabels[key][language],
  }));

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs select-none">
      {/* Tricolor India accent strip */}
      <div className="tricolor-stripe" />
      
      <div className="px-4 py-3 md:px-6 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Left Side: Hamburger & Title */}
        <div className="flex items-center justify-between md:justify-start gap-3 w-full md:w-auto min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <button 
              type="button"
              onClick={open}
              className="lg:hidden p-2 hover:bg-background text-text-secondary hover:text-text-primary rounded-lg border border-border transition cursor-pointer flex-shrink-0"
              title="Open Menu"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>
            
            <div className="min-w-0">
              {/* Hide full title on mobile, show on tablet and up */}
              <h2 className="hidden md:block text-base md:text-lg font-bold font-heading text-text-primary leading-tight truncate">
                {t('topbar.title')}
              </h2>
              {/* Show compact logo text on mobile */}
              <h2 className="md:hidden text-sm font-bold font-heading text-text-primary leading-tight">
                विकास दृष्टि | Vikas Drishti
              </h2>
              <div className="hidden md:flex items-center gap-1 text-[10px] text-text-secondary mt-0.5">
                <Building className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{t('topbar.subtitle')}</span>
              </div>
            </div>
          </div>
          
          {/* Theme Toggle (Right side on mobile) */}
          <div className="md:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-background text-text-secondary hover:text-text-primary rounded-lg border border-border transition cursor-pointer"
              title="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Right Side: Select Dropdowns & Theme Toggle on desktop */}
        <div className="flex items-center justify-between md:justify-end gap-2.5 w-full md:w-auto">
          {/* Language Selector Dropdown */}
          <div className="flex-1 md:flex-initial flex items-center gap-1.5 bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary">
            <Globe className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="w-full md:w-auto bg-background border-none outline-none font-sans font-semibold pr-1 text-text-primary cursor-pointer text-xs"
            >
              <option value="en" className="bg-card text-text-primary">English</option>
              <option value="ta" className="bg-card text-text-primary">தமிழ்</option>
              <option value="hi" className="bg-card text-text-primary">हिंदी</option>
            </select>
          </div>

          {/* District Dropdown Filter */}
          {onDistrictChange && (
            <div className="flex-2 md:flex-initial flex items-center gap-1.5 bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs text-text-primary">
              <MapPin className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
              <select
                value={selectedDistrict}
                onChange={(e) => onDistrictChange(e.target.value)}
                className="w-full md:w-auto bg-background border-none outline-none font-sans font-medium pr-1 text-text-primary cursor-pointer text-xs"
              >
                {districts.map((d) => (
                  <option key={d.value} value={d.value} className="bg-card text-text-primary font-sans">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Theme Control Toggle (Visible only on desktop) */}
          <button
            onClick={toggleTheme}
            className="hidden md:flex p-2 hover:bg-background text-text-secondary hover:text-text-primary rounded-lg border border-border transition cursor-pointer"
            title="Toggle Theme"
          >
            {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
