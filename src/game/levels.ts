import { CHAPTER_GROUPS, CHAPTER_LEVELS } from './levels_chapters';
import { BreakablePropKind, DialogueLine, EnemyKind, LevelTheme } from './types';

export { CHAPTER_GROUPS };

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'stone' | 'wood' | 'oneway';
}

export interface BreakablePropDef {
  id: string;
  kind: BreakablePropKind;
  x: number;
  y: number;
  w: number;
  h: number;
  hp?: number;
  coins?: number;
  heal?: number;
}

export interface MovingPlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  speed: number;
  phase?: number;
}

export interface LadderDef {
  x: number;
  y: number;
  h: number;
}

export interface HazardDef {
  x: number;
  y: number;
  w: number;
}

export interface EnemySpawn {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  patrolMinX: number;
  patrolMaxX: number;
}

export interface CoinDef {
  x: number;
  y: number;
}

export interface ChestDef {
  id: string;
  x: number;
  y: number;
  coins: number;
  itemId?: string;
  heal?: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface LoreDef {
  id: string;
  x: number;
  y: number;
  loreKey: string;
}

export interface StoryTrigger {
  id: string;
  x: number;
  lines: DialogueLine[];
  mood?: 'explore' | 'memory' | 'boss';
  nonBlocking?: boolean;
}

export interface LevelDef {
  index: number;
  titleAr: string;
  titleEn: string;
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  theme: LevelTheme;
  platforms: PlatformDef[];
  breakables?: BreakablePropDef[];
  movingPlatforms?: MovingPlatformDef[];
  ladders: LadderDef[];
  hazards: HazardDef[];
  enemies: EnemySpawn[];
  coins: CoinDef[];
  chests: ChestDef[];
  checkpoints: CheckpointDef[];
  lore: LoreDef[];
  triggers: StoryTrigger[];
  miraPos?: { x: number; y: number };
  exitPos?: { x: number; y: number };
  bossArena?: {
    triggerX: number;
    leftWallX: number;
    rightWallX: number;
    bossSpawnX: number;
    bossSpawnY: number;
    bossKind: EnemyKind;
    bossHp?: number;
    rewardItemId?: string;
    nameAr: string;
    nameEn: string;
    introDialogue: DialogueLine[];
  };
  introDialogue: DialogueLine[];
  victoryDialogue: DialogueLine[];
}

const BASE_LEVELS: LevelDef[] = [
  {
    index: 0,
    titleAr: 'الفصل ١ · الشاطئ المحطّم',
    titleEn: 'Chapter I · The Broken Shore',
    width: 3120,
    height: 360,
    spawnX: 64,
    spawnY: 224,
    theme: 'shore',
    platforms: [
      // Starting wrecked beach + driftwood overlook
      { x: 0, y: 272, w: 432, h: 88, kind: 'stone' },
      { x: 176, y: 208, w: 112, h: 16, kind: 'oneway' },
      // Wrecked hull bridge over shallow surf
      { x: 472, y: 256, w: 128, h: 16, kind: 'oneway' },
      // Mid cliff & sunken tide grotto
      { x: 632, y: 272, w: 360, h: 88, kind: 'stone' },
      { x: 672, y: 192, w: 192, h: 16, kind: 'oneway' },
      { x: 928, y: 152, w: 192, h: 16, kind: 'oneway' },
      // Main harbor pier + watchtower scaffolding
      { x: 1024, y: 272, w: 480, h: 88, kind: 'wood' },
      { x: 1168, y: 208, w: 144, h: 16, kind: 'oneway' },
      { x: 1248, y: 144, w: 128, h: 16, kind: 'oneway' },
      // Sea-stacks & fragile pier stretch (1536..2180)
      { x: 1552, y: 240, w: 96, h: 16, kind: 'oneway' },
      { x: 1776, y: 212, w: 112, h: 16, kind: 'oneway' },
      { x: 1936, y: 272, w: 288, h: 88, kind: 'stone' },
      { x: 1984, y: 192, w: 128, h: 16, kind: 'oneway' },
      // Ruined Lighthouse Courtyard & Stage 1 Boss Arena (2264..3120)
      { x: 2264, y: 256, w: 856, h: 104, kind: 'stone' },
      { x: 2344, y: 188, w: 112, h: 16, kind: 'oneway' },
      { x: 2560, y: 148, w: 112, h: 16, kind: 'oneway' },
      { x: 2720, y: 192, w: 112, h: 16, kind: 'oneway' },
    ],
    breakables: [
      { id: 's1_brk_1', kind: 'crate', x: 356, y: 252, w: 20, h: 20, hp: 20, coins: 6 },
      { id: 's1_brk_2', kind: 'crate', x: 376, y: 252, w: 20, h: 20, hp: 20, coins: 6 },
      { id: 's1_brk_3', kind: 'cursed_barrel', x: 792, y: 172, w: 18, h: 20, hp: 18, coins: 8, heal: 14 },
      { id: 's1_brk_4', kind: 'fragile_plank', x: 1672, y: 228, w: 64, h: 12, hp: 16 },
      { id: 's1_brk_5', kind: 'crate', x: 2088, y: 252, w: 20, h: 20, hp: 22, coins: 8 },
      { id: 's1_brk_6', kind: 'crate', x: 2088, y: 232, w: 20, h: 20, hp: 22, heal: 18 },
      { id: 's1_brk_7', kind: 'cursed_barrel', x: 2292, y: 236, w: 18, h: 20, hp: 18, coins: 10, heal: 15 },
    ],
    ladders: [
      { x: 1200, y: 208, h: 64 },
      { x: 1296, y: 144, h: 64 },
      { x: 2024, y: 192, h: 80 },
      { x: 2384, y: 188, h: 68 },
    ],
    hazards: [
      { x: 776, y: 256, w: 48 },
      { x: 1376, y: 256, w: 48 },
      { x: 2144, y: 256, w: 48 },
      { x: 2440, y: 240, w: 32 },
    ],
    enemies: [
      { id: 's1_e1', kind: 'forgotten_pirate', x: 290, y: 240, patrolMinX: 210, patrolMaxX: 344 },
      { id: 's1_e2', kind: 'hollow_creature', x: 700, y: 244, patrolMinX: 648, patrolMaxX: 760 },
      { id: 's1_e3', kind: 'flying_shadow', x: 1020, y: 120, patrolMinX: 900, patrolMaxX: 1150 },
      { id: 's1_e4', kind: 'abyssal_marksman', x: 1120, y: 240, patrolMinX: 1040, patrolMaxX: 1240 },
      { id: 's1_e5', kind: 'flying_shadow', x: 1680, y: 136, patrolMinX: 1550, patrolMaxX: 1860 },
      { id: 's1_e6', kind: 'plague_berserker', x: 1990, y: 240, patrolMinX: 1944, patrolMaxX: 2070 },
      { id: 's1_e7', kind: 'cursed_guardian', x: 2350, y: 220, patrolMinX: 2290, patrolMaxX: 2425 },
    ],
    coins: [
      { x: 196, y: 188 }, { x: 220, y: 188 }, { x: 244, y: 188 },
      { x: 504, y: 236 }, { x: 536, y: 236 },
      { x: 716, y: 172 }, { x: 748, y: 172 }, { x: 780, y: 172 },
      { x: 968, y: 132 }, { x: 1000, y: 132 },
      { x: 1276, y: 124 }, { x: 1308, y: 124 },
      { x: 1588, y: 220 }, { x: 1696, y: 204 }, { x: 1816, y: 192 },
      { x: 2036, y: 172 }, { x: 2592, y: 128 }, { x: 2624, y: 128 },
    ],
    chests: [
      { id: 's1_c1', x: 1052, y: 138, coins: 25, heal: 25 },
      { id: 's1_c2', x: 1304, y: 130, coins: 35, itemId: 'captain_log' },
      { id: 's1_c3', x: 2064, y: 178, coins: 35, heal: 40 },
    ],
    checkpoints: [
      { id: 's1_cp1', x: 660, y: 248 },
      { id: 's1_cp2', x: 1960, y: 248 },
      { id: 's1_cp3', x: 2280, y: 232 },
    ],
    lore: [
      { id: 's1_l1', x: 128, y: 250, loreKey: 'shore_tablet' },
      { id: 's1_l2', x: 872, y: 250, loreKey: 'hidden_cove_note' },
    ],
    triggers: [
      {
        id: 's1_tr_flame',
        x: 1040,
        nonBlocking: true,
        lines: [
          {
            id: 'tr_fl_1',
            speakerId: 'rook',
            speakerAr: 'روك',
            speakerEn: 'Rook',
            textAr: 'طاقة أرجوانية باردة تسري في نصل سيفي... «لهب الفراغ» ما زال يستجيب لي.',
            textEn: 'A cold violet flame coils around my cutlass... the Hollow Flame still answers my call.',
            mood: 'mystery',
          },
        ],
      },
    ],
    bossArena: {
      triggerX: 2536,
      leftWallX: 2488,
      rightWallX: 2948,
      bossSpawnX: 2848,
      bossSpawnY: 204,
      bossKind: 'shore_warden',
      nameAr: 'حارس الشاطئ الغارق',
      nameEn: 'The Abyssal Shore Warden',
      introDialogue: [
        {
          id: 's1_boss_intro',
          speakerId: 'warden',
          speakerAr: 'حارس الشاطئ الغارق',
          speakerEn: 'The Abyssal Shore Warden',
          textAr: 'لا أحد يبلغ منارة أسترافال دون أن يدفع ضريبة الأعماق... اثبت مكانك يا منبوذ المدّ!',
          textEn: 'None reach the Astraval Lighthouse without paying the abyssal toll... Stand and break against the tide!',
          mood: 'danger',
        },
      ],
    },
    miraPos: { x: 3000, y: 220 },
    exitPos: { x: 3064, y: 218 },
    introDialogue: [
      {
        id: 's1_intro_1',
        speakerId: 'narrator',
        speakerAr: 'الشاطئ المحطّم',
        speakerEn: 'The Broken Shore',
        textAr: 'استيقظ روك على رمال شاطئ منسيّ، لا يحمل من ماضيه سوى سيفٍ ملعون ووشاحٍ قرمزي تبلّل بمياه المدّ.',
        textEn: 'Rook awakens upon a forgotten shore, carrying only a cursed cutlass and a salt-stained crimson scarf.',
        mood: 'quiet',
      },
      {
        id: 's1_intro_2',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'أين أنا...؟ صوت الأمواج يهمس باسمٍ لا أذكره: «أسترافال». عليّ أن أجد من بقي حيًا على هذا الساحل.',
        textEn: 'Where am I...? The surf whispers a name I cannot place: "Astraval." I must search this ruined coast.',
        mood: 'mystery',
      },
    ],
    victoryDialogue: [
      {
        id: 's1_mira_1',
        speakerId: 'mira',
        speakerAr: 'ميرا — حارسة المنارة',
        speakerEn: 'Mira — Lighthouse Keeper',
        textAr: 'لقد نجوتَ من المدّ إذن يا روك... لا تنظر إلى الخلف. السفينة الشبحية ترسو عند الميناء المكسور، وعليها ما ضاع منك.',
        textEn: 'So you survived the tide, Rook... Look ahead. A ghost galleon rests at the shattered pier—holding what you lost.',
        mood: 'memory',
      },
      {
        id: 's1_mira_2',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'أنتِ تعرفين اسمي؟ كيف—',
        textEn: 'You know my name? How—',
        mood: 'mystery',
      },
      {
        id: 's1_mira_3',
        speakerId: 'mira',
        speakerAr: 'ميرا — حارسة المنارة',
        speakerEn: 'Mira — Lighthouse Keeper',
        textAr: 'سأجيبك حين تعود من السفينة. ابحث عن الشارة الملكية هناك... واحذر من القبطان الغريق.',
        textEn: 'I will answer when you return from that vessel. Seek the royal signet aboard... and beware the Drowned Captain.',
        mood: 'danger',
      },
    ],
  },
  {
    index: 1,
    titleAr: 'الفصل ١ · السفينة الشبحية',
    titleEn: 'Chapter I · The Ghost Ship',
    width: 3200,
    height: 360,
    spawnX: 64,
    spawnY: 224,
    theme: 'ship',
    platforms: [
      // Boarding ramp & fore-deck
      { x: 0, y: 272, w: 512, h: 88, kind: 'wood' },
      { x: 192, y: 208, w: 128, h: 16, kind: 'oneway' },
      // Mid ship hold & upper rigging
      { x: 560, y: 248, w: 128, h: 16, kind: 'oneway' },
      { x: 736, y: 272, w: 480, h: 88, kind: 'wood' },
      { x: 800, y: 192, w: 160, h: 16, kind: 'oneway' },
      { x: 912, y: 128, w: 176, h: 16, kind: 'oneway' },
      // Sunken lower cargo hold & suspended beams (1264..1860)
      { x: 1264, y: 224, w: 96, h: 16, kind: 'oneway' },
      { x: 1408, y: 176, w: 128, h: 16, kind: 'oneway' },
      { x: 1568, y: 272, w: 320, h: 88, kind: 'wood' },
      { x: 1648, y: 196, w: 128, h: 16, kind: 'oneway' },
      // Gun-deck upper crossing
      { x: 2080, y: 272, w: 336, h: 88, kind: 'wood' },
      { x: 2144, y: 198, w: 128, h: 16, kind: 'oneway' },
      // Quarterdeck Boss Arena (2460..3200)
      { x: 2460, y: 272, w: 740, h: 88, kind: 'wood' },
      { x: 2576, y: 196, w: 112, h: 16, kind: 'oneway' },
      { x: 2880, y: 196, w: 112, h: 16, kind: 'oneway' },
      { x: 2728, y: 144, w: 112, h: 16, kind: 'oneway' },
    ],
    movingPlatforms: [
      // Swinging cargo hoist across the flooded belly of the galleon
      { x: 1920, y: 232, w: 80, h: 14, minX: 1910, maxX: 2010, minY: 204, maxY: 244, speed: 1.5, phase: 0 },
    ],
    breakables: [
      { id: 's2_brk_1', kind: 'crate', x: 420, y: 252, w: 20, h: 20, hp: 20, coins: 6 },
      { id: 's2_brk_2', kind: 'cursed_barrel', x: 444, y: 252, w: 18, h: 20, hp: 18, coins: 10, heal: 16 },
      { id: 's2_brk_3', kind: 'fragile_plank', x: 1110, y: 204, w: 64, h: 12, hp: 16 },
      { id: 's2_brk_4', kind: 'crate', x: 1690, y: 176, w: 20, h: 20, hp: 20, coins: 8 },
      { id: 's2_brk_5', kind: 'cursed_barrel', x: 1820, y: 252, w: 18, h: 20, hp: 20, coins: 12, heal: 20 },
      { id: 's2_brk_6', kind: 'fragile_plank', x: 2290, y: 220, w: 64, h: 12, hp: 18 },
      { id: 's2_brk_7', kind: 'crate', x: 2368, y: 252, w: 20, h: 20, hp: 22, heal: 18 },
    ],
    ladders: [
      { x: 864, y: 192, h: 80 },
      { x: 960, y: 128, h: 64 },
      { x: 1696, y: 196, h: 76 },
    ],
    hazards: [
      { x: 344, y: 256, w: 48 },
      { x: 1056, y: 256, w: 48 },
      { x: 1760, y: 256, w: 48 },
      { x: 2260, y: 256, w: 48 },
    ],
    enemies: [
      { id: 's2_e1', kind: 'plague_berserker', x: 270, y: 240, patrolMinX: 190, patrolMaxX: 335 },
      { id: 's2_e2', kind: 'flying_shadow', x: 600, y: 140, patrolMinX: 520, patrolMaxX: 740 },
      { id: 's2_e3', kind: 'abyssal_marksman', x: 840, y: 240, patrolMinX: 750, patrolMaxX: 980 },
      { id: 's2_e4', kind: 'iron_juggernaut', x: 1140, y: 232, patrolMinX: 1110, patrolMaxX: 1200 },
      { id: 's2_e5', kind: 'void_acolyte', x: 1360, y: 110, patrolMinX: 1260, patrolMaxX: 1520 },
      { id: 's2_e6', kind: 'forgotten_pirate', x: 1620, y: 240, patrolMinX: 1575, patrolMaxX: 1745 },
      { id: 's2_e7', kind: 'cursed_guardian', x: 2150, y: 234, patrolMinX: 2095, patrolMaxX: 2245 },
    ],
    coins: [
      { x: 224, y: 188 }, { x: 256, y: 188 },
      { x: 604, y: 228 }, { x: 636, y: 228 },
      { x: 960, y: 108 }, { x: 992, y: 108 }, { x: 1024, y: 108 },
      { x: 1300, y: 204 }, { x: 1456, y: 156 },
      { x: 1950, y: 180 }, { x: 2190, y: 178 },
      { x: 2620, y: 176 }, { x: 2920, y: 176 },
    ],
    chests: [
      { id: 's2_c1', x: 1044, y: 114, coins: 40, itemId: 'tide_crest', heal: 30 },
      { id: 's2_c2', x: 1448, y: 162, coins: 45, heal: 40 },
      { id: 's2_c3', x: 2216, y: 184, coins: 40, heal: 40 },
    ],
    checkpoints: [
      { id: 's2_cp1', x: 768, y: 248 },
      { id: 's2_cp2', x: 1592, y: 248 },
      { id: 's2_cp3', x: 2112, y: 248 },
    ],
    lore: [
      { id: 's2_l1', x: 468, y: 250, loreKey: 'galleon_manifest' },
    ],
    triggers: [],
    bossArena: {
      triggerX: 2530,
      leftWallX: 2460,
      rightWallX: 3150,
      bossSpawnX: 2980,
      bossSpawnY: 216,
      bossKind: 'drowned_captain',
      nameAr: 'القبطان الغريق',
      nameEn: 'The Drowned Captain',
      introDialogue: [
        {
          id: 'boss_intro',
          speakerId: 'captain',
          speakerAr: 'القبطان الغريق',
          speakerEn: 'The Drowned Captain',
          textAr: 'المدّ الفارغ لا يعيد شيئًا يا وريث أسترافال... خاتمُك لي، وهذه السفينة قبرُك!',
          textEn: 'The Hollow Tide returns nothing, heir of Astraval... Your ring is mine, and this deck your grave!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's2_intro_1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'أخشاب هذه السفينة لا تزال تقطر ماءً أسود... هنا سأجد الحقيقة.',
        textEn: 'These timbers still drip with black tidewater... The truth awaits aboard.',
        mood: 'mystery',
      },
    ],
    victoryDialogue: [
      {
        id: 's2_vic_1',
        speakerId: 'narrator',
        speakerAr: 'الخاتم الملكي',
        speakerEn: 'The Royal Signet',
        textAr: 'تلاشى القبطان الغريق في الضباب، وسقط من قبضته خاتمٌ فضيّ يتوهج بشعار مملكة أسترافال.',
        textEn: 'The Drowned Captain dissolved into the mist, leaving behind a silver ring bearing the crest of Astraval.',
        mood: 'memory',
      },
      {
        id: 's2_vic_2',
        speakerId: 'mira',
        speakerAr: 'ميرا — حارسة المنارة',
        speakerEn: 'Mira — Lighthouse Keeper',
        textAr: 'هذا الخاتم... شعار الملك ألدرك! لقد آن الأوان لتعرف: أنت لست مجرد ناجٍ يا روك، أنت الوريث الأخير لأسترافال.',
        textEn: 'That ring... King Aldric’s crest! The hour has come: you are no mere castaway, Rook—you are the Last Heir of Astraval.',
        mood: 'memory',
      },
      {
        id: 's2_vic_3',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'الملك ألدرك...؟ إذن هذا السيف وهذه الذكرى لم يكونا وهمًا. سأكمل الطريق نحو المملكة الصامتة.',
        textEn: 'King Aldric...? Then this blade and these echoes were no dream. My path leads onward to the Silent Kingdom.',
        mood: 'quiet',
      },
    ],
  },
];

export const LEVELS: LevelDef[] = [...BASE_LEVELS, ...CHAPTER_LEVELS];

