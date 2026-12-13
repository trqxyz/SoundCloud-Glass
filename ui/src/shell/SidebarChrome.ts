import type { Language, LayoutItemView } from '../core/gen/rpc';

export const LANGUAGES: ReadonlyArray<{ code: Language; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'ko', label: '한국어' },
  { code: 'pt', label: 'Português' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
];

export type ProfileView = {
  urn: string;
  username: string;
  avatar: string | null;
  premium: boolean;
};

export function sameProfile(a: ProfileView | null, b: ProfileView | null): boolean {
  return (
    a === b ||
    (Boolean(a && b) &&
      a!.urn === b!.urn &&
      a!.username === b!.username &&
      a!.avatar === b!.avatar &&
      a!.premium === b!.premium)
  );
}

export const EMPTY_LAYOUT_ITEMS: readonly LayoutItemView[] = [];

export function sameLayoutItems(
  a: readonly LayoutItemView[],
  b: readonly LayoutItemView[],
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i]?.id !== b[i]?.id || a[i]?.hidden !== b[i]?.hidden) return false;
  }
  return true;
}
