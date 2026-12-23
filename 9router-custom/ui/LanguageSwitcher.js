"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { LOCALES } from "@/i18n/config";
import { getPreferredLocale, savePreferredLocale } from "@/i18n/preference";
import { reloadTranslations } from "@/i18n/runtime";
import { useDialogBehavior } from "./Modal";

// Locale display names and flags - will be translated by runtime i18n
const getLocaleInfo = (locale) => {
  const locales = {
    "en": { name: "English", flag: "🇺🇸", code: "us" },
    "vi": { name: "Tiếng Việt", flag: "🇻🇳", code: "vn" },
    "zh-CN": { name: "简体中文", flag: "🇨🇳", code: "cn" },
    "zh-TW": { name: "繁體中文", flag: "🇹🇼", code: "tw" },
    "ja": { name: "日本語", flag: "🇯🇵", code: "jp" },
    "pt-BR": { name: "Português (Brasil)", flag: "🇧🇷", code: "br" },
    "pt-PT": { name: "Português (Portugal)", flag: "🇵🇹", code: "pt" },
    "ko": { name: "한국어", flag: "🇰🇷", code: "kr" },
    "es": { name: "Español", flag: "🇪🇸", code: "es" },
    "de": { name: "Deutsch", flag: "🇩🇪", code: "de" },
    "fr": { name: "Français", flag: "🇫🇷", code: "fr" },
    "he": { name: "עברית", flag: "🇮🇱", code: "il" },
    "ar": { name: "العربية", flag: "🇸🇦", code: "sa" },
    "ru": { name: "Русский", flag: "🇷🇺", code: "ru" },
    "pl": { name: "Polski", flag: "🇵🇱", code: "pl" },
    "cs": { name: "Čeština", flag: "🇨🇿", code: "cz" },
    "nl": { name: "Nederlands", flag: "🇳🇱", code: "nl" },
    "tr": { name: "Türkçe", flag: "🇹🇷", code: "tr" },
    "uk": { name: "Українська", flag: "🇺🇦", code: "ua" },
    "tl": { name: "Tagalog", flag: "🇵🇭", code: "ph" },
    "id": { name: "Indonesia", flag: "🇮🇩", code: "id" },
    "th": { name: "ไทย", flag: "🇹🇭", code: "th" },
    "km": { name: "ខ្មែរ", flag: "🇰🇭", code: "kh" },
    "hi": { name: "हिन्दी", flag: "🇮🇳", code: "in" },
    "bn": { name: "বাংলা", flag: "🇧🇩", code: "bd" },
    "ur": { name: "اردو", flag: "🇵🇰", code: "pk" },
    "ro": { name: "Română", flag: "🇷🇴", code: "ro" },
    "sv": { name: "Svenska", flag: "🇸🇪", code: "se" },
    "it": { name: "Italiano", flag: "🇮🇹", code: "it" },
    "el": { name: "Ελληνικά", flag: "🇬🇷", code: "gr" },
    "hu": { name: "Magyar", flag: "🇭🇺", code: "hu" },
    "fi": { name: "Suomi", flag: "🇫🇮", code: "fi" },
    "da": { name: "Dansk", flag: "🇩🇰", code: "dk" },
    "no": { name: "Norsk", flag: "🇳🇴", code: "no" },
    "fa": { name: "فارسی", flag: "🇮🇷", code: "ir" }
  };
  return locales[locale] || { name: locale, flag: "🌐", code: null };
};

function FlagIcon({ code, fallback, className = "w-7 h-5" }) {
  if (!code) return <span className="text-xl">{fallback}</span>;
  return (
    <img
      src={`https://flagcdn.com/${code}.svg`}
      alt={code.toUpperCase()}
      className={`${className} object-cover rounded-[3px] shadow-sm inline-block`}
      loading="lazy"
    />
  );
}

export default function LanguageSwitcher({ className = "", isOpen: controlledOpen, onClose, hideTrigger = false }) {
  const [locale, setLocale] = useState("en");
  const [isPending, setIsPending] = useState(false);
  const [internalOpen, setInternalOpen] = useState(false);
  const modalRef = useRef(null);

  const isControlled = typeof controlledOpen === "boolean";
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setIsOpen = (value, nextLocale = locale) => {
    if (isControlled) {
      if (!value && onClose) onClose(nextLocale);
    } else {
      setInternalOpen(value);
    }
  };

  useDialogBehavior({ isOpen, onClose: () => setIsOpen(false), panelRef: modalRef });

  useEffect(() => {
    setLocale(getPreferredLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const handleSetLocale = async (nextLocale) => {
    if (nextLocale === locale || isPending) return;

    setIsPending(true);
    try {
      await savePreferredLocale(nextLocale);

      // Reload translations without full page reload
      await reloadTranslations();
      setLocale(nextLocale);
      setIsOpen(false, nextLocale);
    } catch (err) {
      console.error("Failed to set locale:", err);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className={className}>
      {/* Trigger button */}
      {!hideTrigger && (
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={isPending}
          className="flex items-center gap-2 px-3 py-2 rounded-full text-text-muted hover:text-text-main hover:bg-white/45 dark:hover:bg-white/8 transition-colors"
          title="Language"
          aria-label="Change language"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          data-i18n-skip="true"
        >
          <span className="material-symbols-outlined text-[20px]">language</span>
          <span className="text-sm font-medium">{getLocaleInfo(locale).name}</span>
          <FlagIcon code={getLocaleInfo(locale).code} fallback={getLocaleInfo(locale).flag} className="w-5 h-3.5" />
        </button>
      )}

      {/* Portal modal - renders at document.body to avoid parent layout constraints */}
      {isOpen && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-i18n-skip="true">
          {/* Overlay */}
          <div
            className="absolute inset-0 lg-scrim"
            onClick={() => setIsOpen(false)}
          />

          {/* Modal content */}
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Select Language"
            tabIndex={-1}
            className="relative w-full lg-glass-strong rounded-[28px] lg-materialize max-w-2xl flex flex-col max-h-[80vh]"
          >
            {/* Modal header */}
            <div className="flex items-center justify-between p-3 border-b border-border">
              <h2 className="text-lg font-semibold text-text-main">Select Language</h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2.5 rounded-full text-text-muted hover:bg-white/45 dark:hover:bg-white/8 transition-colors"
                aria-label="Close"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal body - fixed grid columns, equal sizing */}
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2">
                {LOCALES.map((item) => {
                  const active = locale === item;
                  const info = getLocaleInfo(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSetLocale(item)}
                      disabled={isPending}
                      className={`flex flex-col items-center justify-start gap-1 px-2 py-3 rounded-lg text-xs font-medium transition-colors w-full ${
                        active
                          ? "bg-primary/15 text-primary ring-2 ring-primary"
                          : "text-text-main hover:bg-black/5 dark:hover:bg-white/5"
                      } ${isPending ? "opacity-70 cursor-wait" : ""}`}
                      title={info.name}
                    >
                      <FlagIcon code={info.code} fallback={info.flag} className="w-8 h-6" />
                      {/* Fixed 2-line height so all cards are uniform */}
                      <span className="text-center leading-tight line-clamp-2 h-8 flex items-center">{info.name}</span>
                      {active && (
                        <span className="material-symbols-outlined text-sm">check</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
