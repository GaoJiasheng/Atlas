import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { topicSchema, type TopicMeta } from '../../src/content/schema/topic';
import { prepareEngineData } from '../../src/engines/core/loading-data';
import { firstFrameModules, timeView } from '../../src/engines/time-scene/first-frame';
import { kits, loadTimeKits, timeKits } from '../../src/engines/time-scene/kits';

const topicOf = (slug: string): TopicMeta => topicSchema.parse(parse(readFileSync(`src/content/topics/${slug}/topic.yaml`, 'utf8')));

describe('TimeScene kits', () => {
  it('selects each kit from the topic that draws with it', () => {
    expect(timeKits(topicOf('ww2'))).toEqual([]);
    expect(timeKits(topicOf('americas-states'))).toEqual(['dated']);
    expect(timeKits(topicOf('plates-and-hazards'))).toEqual(['dated', 'catalogue']);
    expect(timeKits(topicOf('warring-states'))).toEqual(['rivers']);
    expect(timeKits(topicOf('zheng-he'))).toEqual([]); // a regional plate without rivers
    expect(timeKits(topicOf('silk-road'))).toEqual(['dated', 'rivers']);
    for (const slug of ['southeast-asia', 'sample-climate', 'dinosaur-earth', 'continental-drift']) expect(timeKits(topicOf(slug)), slug).toEqual([]);
  });
  it('has the selected kits in place before the view renders, and no others', async () => {
    await prepareEngineData('time-scene', {}, topicOf('ww2'));
    expect(kits).toEqual({ dated: null, catalogue: null, rivers: null });
    await prepareEngineData('time-scene', {}, topicOf('warring-states'));
    expect(kits.rivers?.parseRivers).toBeTypeOf('function');
    expect(kits.dated).toBeNull();
    await loadTimeKits(topicOf('plates-and-hazards'));
    expect(kits.dated?.createDatedMapLayer).toBeTypeOf('function');
    expect(kits.catalogue?.resolveCataloguePick).toBeTypeOf('function');
  });
  it('lists one map per topic for the preload and the JS budget, in files that exist', () => {
    const maps = ['stages/geo/controller.ts', 'stages/geo/climatologyController.ts', 'rotation-map.ts', 'reconstruction-map.ts'];
    for (const slug of readdirSync('src/content/topics')) {
      const topic = topicOf(slug);
      if (topic.engine !== 'time-scene') continue;
      const files = [timeView(topic), ...firstFrameModules(topic, { figure: true })];
      expect(files.filter((file) => maps.includes(file)), slug).toHaveLength(1);
      for (const file of files) expect(existsSync(`src/engines/time-scene/${file}`), `${slug} ${file}`).toBe(true);
    }
  });
});
