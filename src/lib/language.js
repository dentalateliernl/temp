import { createContext, useContext, useState } from 'react';

const translations = {
  nl: { dashboard: 'Dashboard', cases: 'Cases', tickets: 'Tickets', practices: 'Praktijken' },
  en: { dashboard: 'Dashboard', cases: 'Cases', tickets: 'Tickets', practices: 'Practices' }
};

const LanguageCtx = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('nl');
  const t = (key) => translations[language]?.[key] || key;

  return <LanguageCtx.Provider value={{ language, setLanguage, t }}>{children}</LanguageCtx.Provider>;
};

export const useLanguage = () => useContext(LanguageCtx);
