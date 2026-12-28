/** The glossary card of a topic whose definitions carry `{…}` tokens (lessons: fractions, times, measures). */
import { renderRich } from '../../lib/rich-text';
import { GlossaryCard as Card, type GlossaryCardProps } from './GlossaryCard';

export const GlossaryCard = (props: GlossaryCardProps) => <Card {...props} render={renderRich} />;
