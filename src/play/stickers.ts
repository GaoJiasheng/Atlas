/**
 * Which topics this iPad has opened: their stickers are in colour (docs/94). Stays on the device.
 * localStorage answers at once but iPadOS may clear it, so the app also keeps the list in a file of its own
 * (`AtlasStickers`, ios/App/App/AtlasViewController.swift); `syncOpened` merges the two.
 */
const KEY = 'atlas:opened';

interface NativeStickers {
  load(): Promise<{ topics?: string[] }>;
  save(options: { topics: string[] }): Promise<unknown>;
}
const native = (): NativeStickers | undefined =>
  (window as { Capacitor?: { Plugins?: { AtlasStickers?: NativeStickers } } }).Capacitor?.Plugins?.AtlasStickers;

export function readOpened(): Set<string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return new Set(Array.isArray(saved) ? saved.filter((s) => typeof s === 'string') : []);
  } catch {
    return new Set();
  }
}

/** Merge both copies (plus `add`) and write back whatever either was missing. */
export async function syncOpened(add?: string): Promise<Set<string>> {
  const all = readOpened();
  if (add) all.add(add);
  const write = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify([...all]));
    } catch {
      /* storage unavailable: the app's own file still has the list */
    }
  };
  write();
  const store = native();
  if (!store) return all;
  try {
    const kept = (await store.load()).topics ?? [];
    kept.forEach((s) => all.add(s));
    write();
    if (all.size > kept.length) await store.save({ topics: [...all] });
  } catch {
    /* the file cannot be read or written: localStorage carries on alone */
  }
  return all;
}
