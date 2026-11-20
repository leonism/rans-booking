import { en } from './en';
import { id } from './id';

export type Language = 'id' | 'en';

/**
 * Locale dictionaries live in `id.ts` / `en.ts` so each language can be edited
 * without scrolling past the other. The public shape stays `{ id, en }`.
 */
export const translations = { id, en } as const;

export type TranslationKey = keyof typeof translations.id;
