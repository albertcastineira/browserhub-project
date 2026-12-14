import { createContext, useContext } from "react";
import { english } from "./literals";
import { spanish } from "./spanish";

export const languages = { en: "English", es: "Espa\u00f1ol" };
export type Language = keyof typeof languages;
export const translations = { en: english, es: spanish };

export const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => boolean;
}>({
  language: "en",
  setLanguage: () => false,
});

export function useLanguage() {
  const { language, setLanguage } = useContext(LanguageContext);
  return { language, setLanguage, strings: translations[language] };
}
