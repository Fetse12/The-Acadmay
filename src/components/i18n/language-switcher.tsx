'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useI18n, SUPPORTED_LANGUAGES, SupportedLanguage } from '@/lib/i18n';
import { Globe, Check, ChevronDown } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, setLanguage } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (lang: SupportedLanguage) => {
    setLanguage(lang);
    setIsOpen(false);
  };

  const currentConfig = SUPPORTED_LANGUAGES[language] || SUPPORTED_LANGUAGES.en;

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Select display language"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-[var(--line)] bg-[var(--bg)] text-xs font-semibold text-[var(--ink)] hover:border-[var(--brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] transition-colors"
      >
        <Globe className="w-3.5 h-3.5 text-[var(--slate)]" aria-hidden="true" />
        <span className="hidden sm:inline">{currentConfig.nativeName}</span>
        <span className="sm:hidden uppercase">{currentConfig.code}</span>
        <ChevronDown className="w-3 h-3 text-[var(--mut)]" aria-hidden="true" />
      </button>

      {isOpen && (
        <ul
          role="listbox"
          aria-label="Available languages"
          className="absolute right-0 mt-1 w-44 rounded-[4px] bg-[var(--bg)] border border-[var(--line)] shadow-lg py-1 z-50 focus:outline-none text-xs"
        >
          {(Object.values(SUPPORTED_LANGUAGES) as typeof currentConfig[]).map((cfg) => {
            const isSelected = cfg.code === language;
            return (
              <li
                key={cfg.code}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(cfg.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(cfg.code);
                  }
                }}
                tabIndex={0}
                className={`flex items-center justify-between px-3 py-2 cursor-pointer transition-colors focus-visible:outline-none focus-visible:bg-[var(--soft)] ${
                  isSelected
                    ? 'bg-[var(--soft)] font-semibold text-[var(--brand)]'
                    : 'text-[var(--ink)] hover:bg-[var(--soft)]'
                }`}
              >
                <div className="flex flex-col">
                  <span>{cfg.nativeName}</span>
                  <span className="text-[10px] text-[var(--mut)] font-normal">{cfg.name}</span>
                </div>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[var(--brand)]" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
