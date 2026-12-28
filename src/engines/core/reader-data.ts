import type { GlossaryTerm } from '../../content/schema/glossary';

/** Read glossary data without importing its optional rich-text renderer. */
export function topicGlossary(data: unknown): readonly GlossaryTerm[] {
  if (!data || typeof data !== 'object' || !('glossary' in data)) return [];
  const file = (data as { glossary?: { terms?: GlossaryTerm[] } }).glossary;
  return file?.terms ?? [];
}

/** The card module this glossary needs: only definitions with `{…}` tokens (lessons) load the full typesetter. */
export function glossaryCardModule(terms: readonly GlossaryTerm[]): 'widgets/GlossaryCard.tsx' | 'widgets/GlossaryCardRich.tsx' {
  return terms.some(({ definition }) => /\{/.test(definition.en + definition.zh)) ? 'widgets/GlossaryCardRich.tsx' : 'widgets/GlossaryCard.tsx';
}
