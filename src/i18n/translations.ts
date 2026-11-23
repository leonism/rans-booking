import { en } from '@/src/i18n/en';
import { id } from '@/src/i18n/id';

export type Language = 'id' | 'en';

/**
 * Locale dictionaries live in `id.ts` / `en.ts` so each language can be edited
 * without scrolling past the other. The public shape stays `{ id, en }`.
 */
export const translations = { id, en } as const;

export type TranslationKey = keyof typeof translations.id;
