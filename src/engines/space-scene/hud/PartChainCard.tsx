/**
 * Top-right card: the part chain as a schematic — groups with parts as
 * columns (flow-only groups get none), parts as numbered nodes (context
 * scenery left out; names use `chainName`, then `short`, then `name`),
 * `connects` as hairlines. Columns longer than ten rows
 * switch to a compact row pitch. The selected part is filled in the signal
 * colour. While the scene runs, the lines a flow with `parts` runs along take
 * that flow's colour at that point of its chain (its `stops`) and march;
 * flows without `parts` colour the lines inside their group.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useScene } from '../../core/context';
import { tx } from '../../../i18n';
import { resolveColorRef } from '../../../theme/theme';
import { chainKey, chainName, flowLinks, partChain } from '../lib/schematic';
import { flowColorAt } from '../lib/flow-stops';
import type { SpaceSceneExt } from '../index';
import type { PartsFile } from '../schema';
import { clip, flowingGroups, isFlowing, spanCss } from './common';

const W = 330;

export function PartChainCard({ file }: { file: PartsFile }) {
  const s = useScene<SpaceSceneExt, { part: string | null; run: boolean; layers: string[] }>((st) => ({
    part: st.part,
    run: st.run,
    layers: st.layers,
  }));
  const layout = useMemo(
    () => partChain(file.parts, file.groups, W, { row: 23, compactRow: 16, compactAfter: 10, header: 18, gap: 10, nameOf: (id) => tx(chainName(file.parts.find((p) => p.id === id)!), 'en').toUpperCase() }),
    [file.parts, file.groups],
  );
  const onFlow = useMemo(() => flowLinks(file.flows), [file.flows]);
  const flows = useMemo(() => new Map(file.flows.map((f) => [f.id, f])), [file.flows]);
  const flowing = flowingGroups(file, s.run, s.layers);
  // Groups whose flows declare their own chain colour only those links.
  const chained = new Set(file.flows.filter((f) => f.parts).map((f) => f.group));
  const groups = new Map(file.groups.map((g) => [g.id, g]));
  const byId = new Map(file.parts.map((p) => [p.id, p]));
  const lineH = layout.compact ? 10 : 11;
  const textDy = layout.compact ? 3.5 : 3.8;

  // On touch a name that still runs past its node (wide letters) is condensed to the node. A folded card has no text
  // lengths, so this waits until the drawing has a size.
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el || !matchMedia('(pointer: coarse)').matches) return;
    const fit = () => {
      for (const name of el.querySelectorAll<SVGTextElement>('.space-chain__name:not([textLength])')) {
        if (name.getComputedTextLength() <= layout.lineWidth) continue;
        name.setAttribute('textLength', String(layout.lineWidth));
        name.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
    };
    const shown = new ResizeObserver(() => void document.fonts.ready.then(fit));
    shown.observe(el);
    return () => shown.disconnect();
  }, [layout]);

  const linkColor = (a: string, b: string, group: string | null): string | undefined => {
    const hit = onFlow.get(chainKey(a, b));
    const flow = hit ? flows.get(hit.flow) : undefined;
    if (hit && flow) return isFlowing(flow, s.run, s.layers) ? spanCss(flowColorAt(flow, hit.u)) : undefined;
    if (!group || chained.has(group)) return undefined;
    const color = flowing.get(group);
    return color ? resolveColorRef(color) : undefined;
  };

  return (
    <svg
      ref={svg}
      className="space-chain"
      data-compact={layout.compact || undefined}
      viewBox={`0 0 ${W} ${layout.height + 4}`}
      role="img"
      aria-label={layout.columns.map((c) => tx(groups.get(c.id)?.name, 'en')).join(' · ')}
    >
      {layout.columns.map((c) => {
        const g = groups.get(c.id);
        const n = file.groups.findIndex((x) => x.id === c.id) + 1;
        return (
          <g key={c.id} className="space-chain__col">
            <text x={c.x} y={11} className="space-chain__head">
              {String(n).padStart(2, '0')} {clip(tx(g?.name, 'en').toUpperCase(), layout.maxChars)}
            </text>
            <line x1={c.x} x2={c.x + c.w} y1={16} y2={16} className="space-chain__rule" style={{ stroke: resolveColorRef(g?.color ?? 'token:ink') }} />
          </g>
        );
      })}
      {layout.links.map((l) => {
        const color = linkColor(l.a, l.b, l.group);
        return (
          <path
            key={`${l.a}-${l.b}`}
            d={l.d}
            className="space-chain__link"
            data-flow={color ? 'on' : undefined}
            style={color ? { stroke: color } : undefined}
          />
        );
      })}
      {layout.nodes.map((n) => {
        const part = byId.get(n.id)!;
        const on = s.part === n.id;
        return (
          <g key={n.id} className="space-chain__node" data-on={on || undefined}>
            <title>{tx(part.name, 'en')} · {tx(part.name, 'zh')}</title>
            <rect x={n.x} y={n.y} width={n.w} height={n.h} />
            <text x={n.x + 4} y={n.y + n.h / 2 + textDy - ((n.lines!.length - 1) / 2) * lineH} className="space-chain__n">
              {String(n.n).padStart(2, '0')}
            </text>
            {n.lines!.map((line, i) => (
              <text
                key={i}
                x={n.x + 20}
                y={n.y + n.h / 2 + textDy + (i - (n.lines!.length - 1) / 2) * lineH}
                className="space-chain__name"
                {...(line.length > layout.maxChars ? { textLength: layout.lineWidth, lengthAdjust: 'spacingAndGlyphs' as const } : {})}
              >
                {line}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
