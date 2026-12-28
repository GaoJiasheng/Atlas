/** The text of a word problem (docs/97 §3.2): the numbers it gives underlined, its question on a dashed line. */
import type { Locale } from '../../core/types';
import type { BilingualText } from '../../../i18n';
import { tx } from '../../../i18n';
import { storyParts } from '../lib/story';

export function StoryText({ story, locale }: { story: BilingualText; locale: Locale }) {
  return (
    <p className="ms-story__text">
      {storyParts(tx(story, locale)).map((p, i) =>
        p.kind === 'text' ? (
          <span key={i}>{p.text}</span>
        ) : (
          <span key={i} data-mark={p.kind}>
            {p.text}
          </span>
        ),
      )}
    </p>
  );
}
