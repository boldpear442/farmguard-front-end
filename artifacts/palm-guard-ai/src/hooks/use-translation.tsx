import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'en' | 'ar';

interface TranslationContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    'app.name': 'PalmGuardAI',
    'nav.home': 'Home',
    'nav.dashboard': 'Dashboard',
    'nav.detect': 'Detect Disease',
    'nav.diseases': 'Disease Guide',
    'nav.history': 'History',
    'nav.login': 'Log In',
    'nav.logout': 'Log Out',
    'home.hero.title': 'Protect Your Date Palms',
    'home.hero.subtitle': 'Expert agronomic AI in your pocket. Detect diseases early and protect your livelihood.',
    'home.hero.cta': 'Start Detection',
    // ... more keys as needed, just basic layout for now
  },
  ar: {
    'app.name': 'حارس النخيل AI',
    'nav.home': 'الرئيسية',
    'nav.dashboard': 'لوحة القيادة',
    'nav.detect': 'الكشف عن الأمراض',
    'nav.diseases': 'دليل الأمراض',
    'nav.history': 'السجل',
    'nav.login': 'تسجيل الدخول',
    'nav.logout': 'تسجيل الخروج',
    'home.hero.title': 'احمِ نخيل التمر الخاص بك',
    'home.hero.subtitle': 'ذكاء اصطناعي زراعي خبير في جيبك. اكتشف الأمراض مبكرًا واحمِ مصدر رزقك.',
    'home.hero.cta': 'ابدأ الكشف',
  }
};

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('palmguard-lang');
    return (saved === 'en' || saved === 'ar') ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('palmguard-lang', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
}
