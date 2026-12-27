/**
 * The iPad app's entry page (docs/94): eight worlds instead of a catalogue. This file holds every word on it;
 * which topic belongs to which world is in worlds.json (shared with scripts/play/art.py).
 */
import data from './worlds.json';

export interface Words {
  en: string;
  zh: string;
}

export const WORLD_IDS = ['space', 'earth', 'wild', 'body', 'machine', 'math', 'sg', 'time'] as const;
export type WorldId = (typeof WORLD_IDS)[number];

interface WorldText {
  name: Words;
  /** The line that asks the child to do something. `\n` marks where Chinese breaks. */
  title: Words;
  /** How to do it. */
  say: Words;
  /** Ink over the world's ground colour, as a token name. */
  ink: string;
  /** Where the "touch here" ring sits, in % of the big object's box. */
  touch: readonly [number, number];
}

const TEXT: Record<WorldId, WorldText> = {
  space: {
    name: { en: 'Space', zh: '太空' },
    title: { en: 'Hold it down to light the engines', zh: '按住它，点火！' },
    say: { en: 'Press the rocket, then let go', zh: '按住火箭，再松手' },
    ink: '--play-white',
    touch: [50, 60],
  },
  earth: {
    name: { en: 'Underground', zh: '地底' },
    title: { en: 'Dare to poke its teeth?', zh: '敢不敢\n戳一下它的牙？' },
    say: { en: 'Quick, it bites', zh: '快戳，它会咬人' },
    ink: '--play-earth-ink',
    touch: [30, 56],
  },
  wild: {
    name: { en: 'In the grass', zh: '草丛' },
    title: { en: 'Touch it. How high will it jump?', zh: '碰它一下，\n看它跳多高' },
    say: { en: 'Just a light touch', zh: '轻轻碰一下' },
    ink: '--play-white',
    touch: [50, 48],
  },
  body: {
    name: { en: 'Your body', zh: '身体' },
    title: { en: 'Poke the heart and make it race', zh: '戳戳心脏，\n让它跑起来' },
    say: { en: 'Keep poking, it speeds up', zh: '一直戳，越戳越快' },
    ink: '--play-white',
    touch: [60, 58],
  },
  machine: {
    name: { en: 'Machines', zh: '机器' },
    title: { en: 'Flick the fan. Why is the air hot?', zh: '拨一下风扇，\n吹出来的\n怎么是热风？' },
    say: { en: 'Swipe across the blades', zh: '在扇叶上划一下' },
    ink: '--play-machine-ink',
    touch: [36, 49],
  },
  math: {
    name: { en: 'Maths', zh: '数学' },
    title: { en: 'Take a slice. What fraction is left?', zh: '拿走一块，\n还剩几分之几？' },
    say: { en: 'Tap a slice', zh: '点一块拿走' },
    ink: '--play-math-ink',
    touch: [36, 72],
  },
  sg: {
    name: { en: 'Singapore', zh: '新加坡' },
    title: { en: 'Tap the port to bring on the night', zh: '点一下港口，\n天就黑了' },
    say: { en: 'The port works at night too', zh: '码头晚上也在干活' },
    ink: '--play-white',
    touch: [56, 56],
  },
  time: {
    name: { en: 'Back in time', zh: '时光' },
    title: { en: 'Turn the dial and go back', zh: '拨动转盘，\n回到从前' },
    say: { en: 'Drag the big wheel left or right', zh: '左右拨下面的大转盘' },
    ink: '--play-white',
    touch: [50, 106],
  },
};

/** Topics that belong together inside a world; a world with one group needs no name for it. */
export interface Group {
  name?: Words;
  topics: readonly string[];
}

export interface World extends WorldText {
  id: WorldId;
  groups: readonly Group[];
  /** Every topic of the world, group after group. */
  topics: readonly string[];
}

export const WORLDS: readonly World[] = WORLD_IDS.map((id) => {
  const groups: readonly Group[] = data.worlds.find((w) => w.id === id)!.groups;
  return { id, ...TEXT[id], groups, topics: groups.flatMap((g) => g.topics) };
});

/** Stops on the time dial, oldest first. Wars are among the stickers, never on a toy. */
export const ERAS: readonly { topic: string; when: Words }[] = data.eras;
/** The stop the dial starts at: the treasure ship. */
export const FIRST_ERA = ERAS.findIndex((e) => e.topic === 'zheng-he');

/** The topic behind a world's big object (for `time`, the one the dial starts at). */
export const leadTopic = (w: World): string => (w.id === 'time' ? ERAS[FIRST_ERA]!.topic : w.topics[0]!);

/** Names short enough for a sticker, where the topic's own short title is not. */
export const SHORT_NAMES: Record<string, Words> = {
  refrigerator: { en: 'Refrigerator', zh: '冰箱' },
  'solar-system': { en: 'Solar System', zh: '太阳系' },
  'sun-earth-moon': { en: 'Sun, Earth, Moon', zh: '日地月' },
  'warring-states': { en: 'Warring States', zh: '春秋·战国' },
  'china-1911-1949': { en: 'China 1911–1949', zh: '中国 1911–1949' },
  'southeast-asia-states': { en: 'Southeast Asia map', zh: '东南亚版图' },
  'south-asia-states': { en: 'South Asia map', zh: '南亚版图' },
  'central-asia-states': { en: 'Central Asia map', zh: '中亚版图' },
  'west-asia-states': { en: 'West Asia map', zh: '西亚版图' },
  'europe-states': { en: 'Europe map', zh: '欧洲版图' },
  'africa-states': { en: 'Africa map', zh: '非洲版图' },
  'americas-states': { en: 'Americas map', zh: '美洲版图' },
  'russia-north-asia-states': { en: 'North Asia map', zh: '北亚版图' },
  'oceania-states': { en: 'Oceania map', zh: '大洋洲版图' },
};

/** Everything the big objects and the page itself say. `{n}` and the like are filled by `fill`. */
export const SAY = {
  go: { en: 'Go inside', zh: '进去看看' },
  book: { en: 'Stickers', zh: '贴纸册' },
  count: { en: '{n}/{all}', zh: '{n}/{all}' },
  close: { en: 'Close', zh: '关上' },
  sound: { en: 'Sound', zh: '声音' },
  worlds: { en: 'Worlds', zh: '各个世界' },
  bookNone: { en: 'Open one to colour it in', zh: '点开一张，它就有颜色了' },
  bookAll: { en: 'The whole book is coloured in!', zh: '整本都涂满了！' },
  bookLeft: { en: '{n} in the whole book are still in pencil', zh: '整本还有 {n} 张是铅笔稿' },
  pageTitle: { en: 'Play', zh: '开始玩' },
  longer: { en: 'Hold a little longer', zh: '再按久一点' },
  igniting: { en: 'Igniting…', zh: '点火中……' },
  letGo: { en: 'Let go!', zh: '松手！' },
  liftOff: { en: 'Lift off!', zh: '升空！' },
  relaunch: { en: 'Launch another?', zh: '再发射一次？' },
  bite1: { en: 'Chomp! Again?', zh: '咔嚓！再来一次？' },
  bite2: { en: 'Whoa, that was close', zh: '哎哟，差点咬到你' },
  bite3: { en: 'What a bite', zh: '牙口真好' },
  hop: { en: 'Boing! Look at those back legs', zh: '嘣！它的后腿特别长' },
  beat: { en: 'Thump, thump, it is speeding up', zh: '扑通，扑通，快起来了' },
  beatFast: { en: 'Thump thump thump! Let it rest', zh: '扑通扑通扑通！让它歇会儿' },
  fan: { en: 'It carries the heat from indoors to outdoors', zh: '屋里的热，被它搬到屋外了' },
  slicesLeft: { en: '{n}/8 left', zh: '还剩 {n}/8' },
  sliceMore: { en: 'Take another', zh: '再拿一块' },
  slice6: { en: '6/8 is the same as 3/4', zh: '6/8 也可以写成 3/4' },
  slice4: { en: 'Exactly half: 4/8 is 1/2', zh: '正好一半，4/8 就是 1/2' },
  slice2: { en: '2/8 is the same as 1/4', zh: '2/8 也可以写成 1/4' },
  sliceNone: { en: 'All gone!', zh: '吃光了！' },
  sliceNew: { en: 'A new one is on its way', zh: '新的一张马上来' },
  night: { en: 'Lights on. Tap again for morning', zh: '灯都亮了，再点一下天亮' },
  morning: { en: 'Good morning', zh: '天亮了' },
} as const satisfies Record<string, Words>;

export const fill = (text: string, vars: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => (key in vars ? String(vars[key]) : all));
