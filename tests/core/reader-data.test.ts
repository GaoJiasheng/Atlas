import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { renderNumbers } from '../../src/lib/number-text';
import { renderRich } from '../../src/lib/rich-text';
import { glossaryCardModule, topicGlossary } from '../../src/engines/core/reader-data';
import { topicGlossary as existing } from '../../src/engines/widgets/GlossaryCard';

describe('optional glossary loading', () => {
  it('preserves data extraction and references without loading the renderer', () => {
    const terms = [{ id: 'test', term: { en: 'Test', zh: '测试' }, definition: { en: 'Definition', zh: '定义' }, see: [] }];
    for (const data of [undefined, null, false, '', {}, { glossary: {} }, { glossary: { terms } }]) {
      expect(topicGlossary(data)).toEqual(existing(data));
    }
    expect(topicGlossary({ glossary: { terms } })).toBe(terms);
  });
  it('typesets every glossary the light card gets exactly as the full typesetter would', () => {
    const cards = new Map<string, string>();
    for (const slug of readdirSync('src/content/topics')) {
      const file = `src/content/topics/${slug}/data/glossary.json`;
      if (!existsSync(file)) continue;
      const terms = topicGlossary({ glossary: JSON.parse(readFileSync(file, 'utf8')) });
      cards.set(slug, glossaryCardModule(terms));
      if (cards.get(slug) === 'widgets/GlossaryCardRich.tsx') continue;
      for (const { definition } of terms) for (const locale of ['en', 'zh'] as const)
        expect(renderToStaticMarkup(renderNumbers(definition[locale], locale)), `${slug}: ${definition[locale]}`).toBe(renderToStaticMarkup(renderRich(definition[locale], locale)));
    }
    expect(cards.get('fractions')).toBe('widgets/GlossaryCardRich.tsx');
    expect(cards.get('americas-states')).toBe('widgets/GlossaryCard.tsx');
  });
  it('keeps amounts and decimals on one line and read in words', () => {
    for (const text of ['about 5.5 million', '= 0.666… and $2.35 + $7', 'v1.2.3', '约 6,050.5 万 ≈ 1.5']) for (const locale of ['en', 'zh'] as const)
      expect(renderToStaticMarkup(renderNumbers(text, locale))).toBe(renderToStaticMarkup(renderRich(text, locale)));
    expect(renderToStaticMarkup(renderNumbers('about 5.5 million', 'en'))).toBe('about <span class="atlas-value" aria-label="five point five">5.5</span> million');
  });
});
