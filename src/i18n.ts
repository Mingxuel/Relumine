import { useAppStore } from './store';
import type { Bi, Lang } from './types';

export function useI18n() {
  const lang = useAppStore((s) => s.lang);

  const tr = (en: string, zh: string) => (lang === 'zh' ? zh : en);
  const b = (value: Bi) => (lang === 'zh' ? value.zh : value.en);

  return { lang, tr, b };
}

export function pickLang(value: Bi, lang: Lang): string {
  return lang === 'zh' ? value.zh : value.en;
}
