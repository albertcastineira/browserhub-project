import { useEffect, type ReactNode } from "react";
import { LanguageContext, type Language } from "./language";

interface LanguageProviderProps {
  language: Language;
  setLanguage: (language: Language) => boolean;
  children: ReactNode;
}

export default function LanguageProvider({ language, setLanguage, children }: LanguageProviderProps) {
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}
