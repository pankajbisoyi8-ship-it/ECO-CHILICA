import React from 'react';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

export const LanguageSwitch = ({ className = '' }) => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'en';

  const toggleLanguage = () => {
    const nextLang = currentLang === 'en' ? 'or' : 'en';
    i18n.changeLanguage(nextLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition min-h-[40px] ${
        currentLang === 'or'
          ? 'bg-lagoon-50 text-lagoon-800 border-lagoon-300 hover:bg-lagoon-100'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
      } ${className}`}
      aria-label={`Switch language. Current: ${currentLang === 'en' ? 'English' : 'Odia'}`}
      title="Toggle English / Odia (ଓଡ଼ିଆ)"
    >
      <Languages className="w-4 h-4 text-lagoon-600" />
      <span className="tracking-wide">
        {currentLang === 'en' ? 'ଓଡ଼ିଆ' : 'English'}
      </span>
    </button>
  );
};

export default LanguageSwitch;
