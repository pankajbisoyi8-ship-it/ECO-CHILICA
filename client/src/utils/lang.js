import i18n from '../i18n';

/**
 * Returns the localized field for an object based on the current active language.
 * Falls back to English if Odia is empty or missing.
 * e.g., pickLang(item, 'name') -> item.nameOr || item.nameEn
 */
export const pickLang = (item, field = 'name') => {
  if (!item) return '';
  const lang = i18n.language || 'en';

  const capitalized = field.charAt(0).toUpperCase() + field.slice(1);
  const orKey = `${field}Or`;
  const enKey = `${field}En`;

  if (lang === 'or') {
    if (item[orKey] && String(item[orKey]).trim() !== '') {
      return item[orKey];
    }
  }

  return item[enKey] || item[field] || '';
};

export default pickLang;
