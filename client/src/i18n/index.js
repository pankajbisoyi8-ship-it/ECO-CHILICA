import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import or from './or.json';

const savedLang = localStorage.getItem('ecowatch_lang') || 'en';
document.documentElement.lang = savedLang;

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      or: { translation: or },
    },
    lng: savedLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes
    },
  });

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('ecowatch_lang', lng);
  document.documentElement.lang = lng;
});

export default i18n;
