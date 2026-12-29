import { formatDistanceToNow, format, parseISO } from 'date-fns';
import i18n from '../i18n';

export const formatRelativeTime = (isoString) => {
  if (!isoString) return '';
  try {
    const date = typeof isoString === 'string' ? parseISO(isoString) : isoString;
    const distance = formatDistanceToNow(date, { addSuffix: true });
    
    // Quick translation for Odia if active
    if (i18n.language === 'or') {
      return distance
        .replace('about ', 'ପ୍ରାୟ ')
        .replace('less than a minute ago', 'କିଛି ସମୟ ପୂର୍ବେ')
        .replace('minute ago', 'ମିନିଟ୍ ପୂର୍ବେ')
        .replace('minutes ago', 'ମିନିଟ୍ ପୂର୍ବେ')
        .replace('hour ago', 'ଘଣ୍ଟା ପୂର୍ବେ')
        .replace('hours ago', 'ଘଣ୍ଟା ପୂର୍ବେ')
        .replace('day ago', 'ଦିନ ପୂର୍ବେ')
        .replace('days ago', 'ଦିନ ପୂର୍ବେ')
        .replace('month ago', 'ମାସ ପୂର୍ବେ')
        .replace('months ago', 'ମାସ ପୂର୍ବେ');
    }
    
    return distance;
  } catch {
    return isoString;
  }
};

export const formatDate = (isoString, formatStr = 'dd MMM yyyy') => {
  if (!isoString) return '';
  try {
    const date = typeof isoString === 'string' ? parseISO(isoString) : isoString;
    return format(date, formatStr);
  } catch {
    return isoString;
  }
};

export const formatDateTime = (isoString) => {
  return formatDate(isoString, 'dd MMM yyyy, hh:mm a');
};
