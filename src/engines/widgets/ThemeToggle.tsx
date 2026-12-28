import type { Locale, Theme } from '../core/types';
import { t, type UiKey } from '../../i18n';
import { useThemeOverride } from '../../lib/prefs';
import { Dropdown, type DropdownItem } from './Dropdown';

const OPTIONS: { id: string; value: Theme | null; key: UiKey }[] = [
  { id: 'auto', value: null, key: 'theme.auto' },
  { id: 'paper', value: 'paper', key: 'theme.paper' },
  { id: 'cinema', value: 'cinema', key: 'theme.cinema' },
];

/** The look choices, the one in force, and the setter (LOOK ▾, and the touch bar's More menu). */
export function useThemeMenu(locale: Locale): { items: DropdownItem[]; selectedId: string; pick(id: string): void } {
  const [override, setOverride] = useThemeOverride();
  return {
    items: OPTIONS.map((o) => ({ id: o.id, label: t(locale, o.key) })),
    selectedId: (OPTIONS.find((o) => o.value === override) ?? OPTIONS[0]!).id,
    pick: (id) => setOverride(OPTIONS.find((o) => o.id === id)?.value ?? null),
  };
}

/**
 * Global look override as a "LOOK ▾" menu: Auto (topic / chapter decides),
 * Paper, Cinema. Stored per device; applied by the host's theme effect.
 */
export function ThemeToggle({ locale, variant = 'site' }: { locale: Locale; variant?: 'site' | 'hud' }) {
  const { items, selectedId, pick } = useThemeMenu(locale);
  return <Dropdown variant={variant} label={t(locale, 'theme.label')} text={t(locale, 'hud.theme')} items={items} selectedId={selectedId} onPick={(item) => pick(item.id)} />;
}
