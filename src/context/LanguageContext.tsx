import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'EN' | 'BN';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  EN: {
    welcome: "Welcome back, Admin",
    overview: "Overview",
    smart_query: "Smart Query",
    analytics: "Analytics",
    reports: "Reports",
    alerts: "Alerts",
    settings: "Settings",
    notifications: "Notifications",
    logout: "Logout",
    main_menu: "Main Menu",
    search_placeholder: "Search analytics or Cmd + K...",
    revenue: "Total Revenue",
    orders: "Total Orders",
    customers: "Active Customers",
    growth: "Growth",
    ask_ai: "Ask AI anything about your store...",
    generate_report: "Generate Full Report",
    predictions: "AI Predictions",
  },
  BN: {
    welcome: "স্বাগতম, অ্যাডমিন",
    overview: "ওভারভিউ",
    smart_query: "স্মার্ট কুয়েরি",
    analytics: "বিশ্লেষণ",
    reports: "প্রতিবেদন",
    alerts: "সতর্কবার্তা",
    settings: "সেটিংস",
    notifications: "বিজ্ঞপ্তি",
    logout: "লগআউট",
    main_menu: "মূল মেনু",
    search_placeholder: "অনুসন্ধান করুন...",
    revenue: "মোট আয়",
    orders: "মোট অর্ডার",
    customers: "সক্রিয় ক্রেতা",
    growth: "প্রবৃদ্ধি",
    ask_ai: "AI কে প্রশ্ন করুন...",
    generate_report: "প্রতিবেদন তৈরি করুন",
    predictions: "পূর্বাভাস",
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('EN');

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
