export type Lang = 'en' | 'fr';

const saved = localStorage.getItem('lang');

export const lang: Lang = (saved ?? navigator.language).startsWith('fr') ? 'fr' : 'en';

export function setLang(next: Lang): void {
  localStorage.setItem('lang', next);
  location.reload();
}
