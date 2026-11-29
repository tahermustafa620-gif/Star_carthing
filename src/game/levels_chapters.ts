import type { BreakablePropDef, LevelDef, MovingPlatformDef, PlatformDef } from './levels';
import type { EnemyKind } from './types';

export interface ChapterGroupDef {
  chapterNumber: number;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  stageIndices: number[];
}

export const CHAPTER_GROUPS: ChapterGroupDef[] = [
  {
    chapterNumber: 1,
    titleAr: 'الفصل الأول · الشاطئ المنسي',
    titleEn: 'Chapter I · The Forgotten Shore',
    subtitleAr: 'منارة أسترافال والسفينة الشبحية وبوابة الميناء',
    subtitleEn: 'Astraval Lighthouse, Ghost Ship & Sunken Gate',
    stageIndices: [0, 1, 2],
  },
  {
    chapterNumber: 2,
    titleAr: 'الفصل الثاني · المملكة الصامتة',
    titleEn: 'Chapter II · The Silent Kingdom',
    subtitleAr: 'شوارع الميناء الصامت والكاتدرائية وبرج الساعة',
    subtitleEn: 'Silent Streets, Sunken Cathedral & Clocktower',
    stageIndices: [3, 4, 5],
  },
  {
    chapterNumber: 3,
    titleAr: 'الفصل الثالث · الخيانة',
    titleEn: 'Chapter III · The Betrayal',
    subtitleAr: 'السجن الغارق وجسر الخيانة وقلعة الأميرال فير',
    subtitleEn: 'Sunken Prison, Betrayal Bridge & Veyr Citadel',
    stageIndices: [6, 7, 8],
  },
  {
    chapterNumber: 4,
    titleAr: 'الفصل الرابع · العرش المفقود',
    titleEn: 'Chapter IV · The Lost Throne',
    subtitleAr: 'أنقاض القصر ورواق المرايا وقاعة العرش',
    subtitleEn: 'Palace Ruins, Dark Mirrors & Lost Throne',
    stageIndices: [9, 10, 11],
  },
  {
    chapterNumber: 5,
    titleAr: 'الفصل الخامس · المدّ الأخير',
    titleEn: 'Chapter V · The Final Tide',
    subtitleAr: 'هاوية الأعماق والختم الأبدي — الوريث الأخير',
    subtitleEn: 'Tide Abyss & The Eternal Seal Finale',
    stageIndices: [12, 13],
  },
];

// Helper to keep unique stage geometries concise & type-safe
const mkP = (x: number, y: number, w: number, h: number, kind: PlatformDef['kind']): PlatformDef => ({
  x,
  y,
  w,
  h,
  kind,
});

const mkB = (
  id: string,
  kind: BreakablePropDef['kind'],
  x: number,
  y: number,
  coins = 0,
  heal = 0
): BreakablePropDef => ({
  id,
  kind,
  x,
  y,
  w: kind === 'fragile_plank' ? 64 : kind === 'cursed_barrel' ? 18 : 20,
  h: kind === 'fragile_plank' ? 12 : 20,
  hp: kind === 'fragile_plank' ? 16 : 22,
  coins: coins || undefined,
  heal: heal || undefined,
});

const mkM = (
  x: number,
  y: number,
  w: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  speed: number,
  phase = 0
): MovingPlatformDef => ({
  x,
  y,
  w,
  h: 14,
  minX,
  maxX,
  minY,
  maxY,
  speed,
  phase,
});

const mkE = (
  id: string,
  kind: EnemyKind,
  x: number,
  y: number,
  patrolMinX: number,
  patrolMaxX: number
) => ({ id, kind, x, y, patrolMinX, patrolMaxX });

export const CHAPTER_LEVELS: LevelDef[] = [
  // =========================================================================
  // STAGE 3 (index 2) — Chapter I Finale: Sunken Harbor Gate (3600px)
  // Architecture: Sea-wall causeway -> sunken gatehouse -> tidal arches + ferry raft -> breakwater -> Gate Arena
  // =========================================================================
  {
    index: 2,
    titleAr: 'الفصل ١ · بوابة الميناء المغمور',
    titleEn: 'Chapter I · Sunken Harbor Gate',
    width: 3600,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'shore',
    platforms: [
      mkP(0, 272, 420, 88, 'stone'),
      mkP(200, 204, 112, 16, 'oneway'),
      // Tidal pilings across open surf
      mkP(468, 240, 88, 16, 'oneway'),
      mkP(604, 198, 96, 16, 'oneway'),
      // Sunken Gatehouse & lower vaulted cellar
      mkP(744, 272, 460, 88, 'stone'),
      mkP(816, 188, 176, 16, 'oneway'),
      mkP(960, 128, 160, 16, 'oneway'),
      // Sea-arch gap with moving ferry raft (1230..1680)
      mkP(1260, 224, 96, 16, 'oneway'),
      mkP(1680, 272, 440, 88, 'wood'),
      mkP(1760, 196, 144, 16, 'oneway'),
      mkP(1940, 144, 144, 16, 'oneway'),
      // Breakwater bastion & checkpoint shrine
      mkP(2168, 228, 104, 16, 'oneway'),
      mkP(2320, 272, 420, 88, 'stone'),
      mkP(2400, 200, 128, 16, 'oneway'),
      // Sunken Gate Boss Courtyard (2780..3600)
      mkP(2780, 256, 820, 104, 'stone'),
      mkP(2912, 184, 112, 16, 'oneway'),
      mkP(3240, 184, 112, 16, 'oneway'),
      mkP(3076, 132, 112, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(1420, 224, 80, 1380, 1600, 212, 232, 1.4, 0),
    ],
    breakables: [
      mkB('s3_b1', 'crate', 340, 252, 6, 0),
      mkB('s3_b2', 'cursed_barrel', 364, 252, 10, 16),
      mkB('s3_b3', 'fragile_plank', 1136, 184, 0, 0),
      mkB('s3_b4', 'crate', 1840, 252, 8, 12),
      mkB('s3_b5', 'cursed_barrel', 2020, 124, 12, 18),
      mkB('s3_b6', 'crate', 2620, 252, 8, 0),
      mkB('s3_b7', 'cursed_barrel', 2816, 236, 10, 20),
    ],
    ladders: [
      { x: 864, y: 188, h: 84 },
      { x: 1008, y: 128, h: 60 },
      { x: 1808, y: 196, h: 76 },
    ],
    hazards: [
      { x: 928, y: 256, w: 48 },
      { x: 1888, y: 256, w: 48 },
      { x: 2544, y: 256, w: 48 },
    ],
    enemies: [
      mkE('s3_e1', 'abyssal_marksman', 260, 236, 160, 330),
      mkE('s3_e2', 'flying_shadow', 540, 128, 450, 710),
      mkE('s3_e3', 'plague_berserker', 820, 240, 760, 916),
      mkE('s3_e4', 'iron_juggernaut', 1050, 232, 990, 1180),
      mkE('s3_e5', 'void_acolyte', 1500, 120, 1340, 1660),
      mkE('s3_e6', 'forgotten_pirate', 1760, 240, 1690, 1875),
      mkE('s3_e7', 'cursed_guardian', 2410, 234, 2340, 2530),
      mkE('s3_e8', 'abyssal_marksman', 2660, 236, 2605, 2730),
    ],
    coins: [
      { x: 224, y: 184 }, { x: 256, y: 184 },
      { x: 500, y: 220 }, { x: 636, y: 178 },
      { x: 996, y: 108 }, { x: 1028, y: 108 },
      { x: 1470, y: 190 }, { x: 1990, y: 124 }, { x: 2208, y: 208 },
      { x: 2956, y: 164 }, { x: 3284, y: 164 },
    ],
    chests: [
      { id: 's3_c1', x: 1076, y: 114, coins: 40, heal: 35 },
      { id: 's3_c2', x: 2048, y: 130, coins: 50, heal: 45 },
      { id: 's3_c3', x: 2472, y: 186, coins: 45, heal: 40 },
    ],
    checkpoints: [
      { id: 's3_cp1', x: 780, y: 248 },
      { id: 's3_cp2', x: 1712, y: 248 },
      { id: 's3_cp3', x: 2356, y: 248 },
    ],
    lore: [],
    triggers: [],
    bossArena: {
      triggerX: 2870,
      leftWallX: 2792,
      rightWallX: 3560,
      bossSpawnX: 3380,
      bossSpawnY: 194,
      bossKind: 'shore_warden',
      bossHp: 460,
      nameAr: 'سادن الميناء الأعمى',
      nameEn: 'The Blind Harbor Sentinel',
      introDialogue: [
        {
          id: 's3_boss_intro',
          speakerId: 'warden',
          speakerAr: 'سادن الميناء الأعمى',
          speakerEn: 'The Blind Harbor Sentinel',
          textAr: 'خاتم الملك لا يفتح بوابة أسترافال بالوعد... أثبت أنك جديرٌ بعبور الضباب!',
          textEn: 'The King’s signet opens no gate on promise alone... Prove you are worthy to pierce the mist!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's3_i1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'تلك البوابة الحجرية تفصل الشاطئ المنسي عن شوارع أسترافال الصامتة... لن يوقفني أحد.',
        textEn: 'That sunken archway guards the road into Astraval’s silent harbor... Nothing will bar my path.',
        mood: 'mystery',
      },
    ],
    victoryDialogue: [
      {
        id: 's3_v1',
        speakerId: 'narrator',
        speakerAr: 'بوابة الميناء',
        speakerEn: 'Harbor Gate',
        textAr: 'انهارت الأقفال الصدئة، وانكشفت أمام روك أسوار المملكة الصامتة المتجمدة في الضباب.',
        textEn: 'The rusted seals shattered, revealing the mist-bound walls of the Silent Kingdom beyond.',
        mood: 'memory',
      },
    ],
  },

  // =========================================================================
  // STAGE 4 (index 3) — Chapter II Stage 1: Silent Harbor Streets (3680px)
  // Architecture: Cobblestone promenade -> twin-story merchant roofs + crates -> canal barge -> Square Arena
  // =========================================================================
  {
    index: 3,
    titleAr: 'الفصل ٢ · شوارع الميناء الصامت',
    titleEn: 'Chapter II · Silent Harbor Streets',
    width: 3680,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'silent_kingdom',
    platforms: [
      mkP(0, 272, 520, 88, 'stone'),
      mkP(168, 196, 144, 16, 'oneway'),
      mkP(344, 144, 128, 16, 'oneway'),
      // Sunken cobblestone canal with moving stone barge
      mkP(572, 240, 80, 16, 'oneway'),
      // Merchant Row (940..1580)
      mkP(940, 272, 640, 88, 'stone'),
      mkP(1020, 200, 176, 16, 'oneway'),
      mkP(1280, 152, 192, 16, 'oneway'),
      // Elevated Rooftop Crossing (1640..2160)
      mkP(1640, 224, 112, 16, 'oneway'),
      mkP(1912, 184, 128, 16, 'oneway'),
      // Old Clock-Market & Silent Fountain (2120..2780)
      mkP(2120, 272, 660, 88, 'stone'),
      mkP(2220, 196, 160, 16, 'oneway'),
      mkP(2440, 140, 176, 16, 'oneway'),
      // Grand Plaza Boss Arena (2840..3680)
      mkP(2840, 272, 840, 88, 'stone'),
      mkP(2968, 196, 128, 16, 'oneway'),
      mkP(3320, 196, 128, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(740, 248, 84, 680, 860, 240, 252, 1.5, 0.2),
      mkM(1788, 204, 80, 1775, 1885, 180, 224, 1.7, 1.1),
    ],
    breakables: [
      mkB('s4_b1', 'crate', 440, 252, 6, 0),
      mkB('s4_b2', 'fragile_plank', 1204, 192, 0, 0),
      mkB('s4_b3', 'cursed_barrel', 1396, 132, 10, 18),
      mkB('s4_b4', 'crate', 1510, 252, 8, 12),
      mkB('s4_b5', 'fragile_plank', 2388, 186, 0, 0),
      mkB('s4_b6', 'crate', 2690, 252, 8, 0),
      mkB('s4_b7', 'cursed_barrel', 2880, 252, 12, 20),
    ],
    ladders: [
      { x: 224, y: 196, h: 76 },
      { x: 1064, y: 200, h: 72 },
      { x: 1328, y: 152, h: 120 },
      { x: 2280, y: 196, h: 76 },
    ],
    hazards: [
      { x: 300, y: 256, w: 48 },
      { x: 1180, y: 256, w: 48 },
      { x: 2560, y: 256, w: 48 },
    ],
    enemies: [
      mkE('s4_e1', 'plague_berserker', 210, 236, 140, 290),
      mkE('s4_e2', 'hollow_creature', 1020, 244, 960, 1170),
      mkE('s4_e3', 'abyssal_marksman', 1350, 120, 1290, 1460),
      mkE('s4_e4', 'iron_juggernaut', 1420, 232, 1260, 1550),
      mkE('s4_e5', 'void_acolyte', 1760, 118, 1640, 2020),
      mkE('s4_e6', 'plague_berserker', 2200, 240, 2136, 2360),
      mkE('s4_e7', 'cursed_guardian', 2630, 234, 2615, 2760),
      mkE('s4_e8', 'flying_shadow', 2480, 96, 2360, 2660),
    ],
    coins: [
      { x: 380, y: 124 }, { x: 412, y: 124 },
      { x: 768, y: 212 }, { x: 1080, y: 180 }, { x: 1112, y: 180 },
      { x: 1344, y: 132 }, { x: 1680, y: 204 }, { x: 1960, y: 164 },
      { x: 2496, y: 120 }, { x: 2528, y: 120 },
      { x: 3016, y: 176 }, { x: 3368, y: 176 },
    ],
    chests: [
      { id: 's4_c1', x: 424, y: 130, coins: 40, heal: 35 },
      { id: 's4_c2', x: 1432, y: 138, coins: 45, heal: 40 },
      { id: 's4_c3', x: 2568, y: 126, coins: 50, heal: 45 },
    ],
    checkpoints: [
      { id: 's4_cp1', x: 968, y: 248 },
      { id: 's4_cp2', x: 2152, y: 248 },
    ],
    lore: [
      { id: 's4_l1', x: 1524, y: 250, loreKey: 'silent_edict' },
    ],
    triggers: [],
    bossArena: {
      triggerX: 2930,
      leftWallX: 2852,
      rightWallX: 3640,
      bossSpawnX: 3440,
      bossSpawnY: 208,
      bossKind: 'clock_warden',
      bossHp: 500,
      nameAr: 'عملاق التروس الصدئة',
      nameEn: 'Rusted Gear Colossus',
      introDialogue: [
        {
          id: 's4_boss_intro',
          speakerId: 'clock',
          speakerAr: 'عملاق التروس الصدئة',
          speakerEn: 'Rusted Gear Colossus',
          textAr: 'الزمن هنا متوقفٌ بأمر الساعة الكبرى... كل خطوةٍ حية تُعد خرقًا للصمت!',
          textEn: 'Time stands frozen by decree of the Grand Clock... Every living step defies the Silence!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's4_i1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'لا صوت في هذه المدينة... حتى المطر يتساقط كرمادٍ ساكن فوق الأرصفة.',
        textEn: 'No voice echoes in these streets... even the rain falls like hushed ash upon the stone.',
        mood: 'quiet',
      },
    ],
    victoryDialogue: [
      {
        id: 's4_v1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'تروس المدينة تئن في الأعماق... الطريق الآن يقود نحو الكاتدرائية الغارقة.',
        textEn: 'The harbor gears groan below... Next lies the Sunken Cathedral.',
        mood: 'mystery',
      },
    ],
  },

  // =========================================================================
  // STAGE 5 (index 4) — Chapter II Stage 2: Cathedral of the Deep (3760px)
  // Architecture: Vaulted Nave -> split upper Triforium rafters vs lower Ossuary crypt -> Bell Lift -> Altar Arena
  // =========================================================================
  {
    index: 4,
    titleAr: 'الفصل ٢ · كاتدرائية الأعماق',
    titleEn: 'Chapter II · Cathedral of the Deep',
    width: 3760,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'silent_kingdom',
    platforms: [
      mkP(0, 272, 460, 88, 'stone'),
      mkP(200, 196, 144, 16, 'oneway'),
      // Sunken Nave Pillars
      mkP(512, 232, 96, 16, 'oneway'),
      mkP(656, 180, 112, 16, 'oneway'),
      // Twin-Path Vaulted Hall (820..1620): Lower Crypt vs Upper Triforium Rafters
      mkP(820, 272, 800, 88, 'stone'),
      mkP(880, 184, 192, 16, 'oneway'),
      mkP(1160, 128, 208, 16, 'oneway'),
      mkP(1440, 184, 144, 16, 'oneway'),
      // Flooded Apse Crossing (1680..2260)
      mkP(1700, 228, 96, 16, 'oneway'),
      mkP(2048, 224, 112, 16, 'oneway'),
      // Choir & Sanctuary Approach (2210..2860)
      mkP(2210, 272, 650, 88, 'stone'),
      mkP(2300, 192, 160, 16, 'oneway'),
      mkP(2540, 136, 160, 16, 'oneway'),
      // High Altar Boss Arena (2910..3760)
      mkP(2910, 260, 850, 100, 'stone'),
      mkP(3040, 188, 120, 16, 'oneway'),
      mkP(3400, 188, 120, 16, 'oneway'),
      mkP(3220, 134, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(1860, 192, 80, 1840, 1990, 156, 228, 1.6, 0.4),
    ],
    breakables: [
      mkB('s5_b1', 'cursed_barrel', 392, 252, 8, 14),
      mkB('s5_b2', 'fragile_plank', 1084, 176, 0, 0),
      mkB('s5_b3', 'crate', 1240, 252, 8, 0),
      mkB('s5_b4', 'crate', 1260, 252, 8, 16),
      mkB('s5_b5', 'cursed_barrel', 1524, 164, 12, 18),
      mkB('s5_b6', 'fragile_plank', 2468, 184, 0, 0),
      mkB('s5_b7', 'cursed_barrel', 2780, 252, 12, 20),
    ],
    ladders: [
      { x: 928, y: 184, h: 88 },
      { x: 1208, y: 128, h: 56 },
      { x: 2352, y: 192, h: 80 },
    ],
    hazards: [
      { x: 980, y: 256, w: 48 },
      { x: 1380, y: 256, w: 48 },
      { x: 2496, y: 256, w: 48 },
    ],
    enemies: [
      mkE('s5_e1', 'abyssal_marksman', 260, 236, 150, 380),
      mkE('s5_e2', 'plague_berserker', 880, 240, 835, 970),
      mkE('s5_e3', 'forgotten_pirate', 1220, 96, 1170, 1350),
      mkE('s5_e4', 'iron_juggernaut', 1500, 232, 1440, 1600),
      mkE('s5_e5', 'void_acolyte', 1860, 114, 1720, 2060),
      mkE('s5_e6', 'cursed_guardian', 2320, 234, 2230, 2475),
      mkE('s5_e7', 'abyssal_marksman', 2620, 236, 2560, 2760),
      mkE('s5_e8', 'void_acolyte', 2590, 92, 2480, 2740),
    ],
    coins: [
      { x: 248, y: 176 }, { x: 548, y: 212 }, { x: 700, y: 160 },
      { x: 1200, y: 108 }, { x: 1232, y: 108 }, { x: 1264, y: 108 },
      { x: 1890, y: 160 }, { x: 2350, y: 172 }, { x: 2600, y: 116 },
      { x: 3088, y: 168 }, { x: 3448, y: 168 },
    ],
    chests: [
      { id: 's5_c1', x: 1320, y: 114, coins: 50, heal: 40 },
      { id: 's5_c2', x: 2652, y: 122, coins: 55, heal: 45 },
    ],
    checkpoints: [
      { id: 's5_cp1', x: 844, y: 248 },
      { id: 's5_cp2', x: 2248, y: 248 },
    ],
    lore: [
      { id: 's5_l1', x: 1552, y: 250, loreKey: 'cathedral_hymn' },
    ],
    triggers: [],
    bossArena: {
      triggerX: 3000,
      leftWallX: 2922,
      rightWallX: 3720,
      bossSpawnX: 3520,
      bossSpawnY: 196,
      bossKind: 'void_warden',
      bossHp: 560,
      nameAr: 'كاهن الصمت الغارق',
      nameEn: 'Drowned Prelate of Silence',
      introDialogue: [
        {
          id: 's5_boss_intro',
          speakerId: 'void',
          speakerAr: 'كاهن الصمت الغارق',
          speakerEn: 'Drowned Prelate of Silence',
          textAr: 'صلّت أسترافال للنجاة فلم يُجبها البحر... والآن نحرس صمتها إلى الأبد.',
          textEn: 'Astraval prayed for salvation and the sea answered with silence... Now we keep its vigil forever.',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's5_i1',
        speakerId: 'mira',
        speakerAr: 'ميرا — صدى المنارة',
        speakerEn: 'Mira — Lighthouse Echo',
        textAr: 'احذر يا روك، في هذه الكاتدرائية تعلّم أتباع فير تسخير ظلال الفراغ.',
        textEn: 'Beware, Rook—within these vaults Veyr’s disciples first wove the shadows of the Void.',
        mood: 'mystery',
      },
    ],
    victoryDialogue: [
      {
        id: 's5_v1',
        speakerId: 'narrator',
        speakerAr: 'نواقيس الصمت',
        speakerEn: 'Bells of Silence',
        textAr: 'تردد رنين جرسٍ خافت أعلى برج الساعة... كأن نبض المملكة يحاول العودة.',
        textEn: 'A faint chime echoed from the Clocktower above—as if the kingdom’s pulse stirred once more.',
        mood: 'memory',
      },
    ],
  },

  // =========================================================================
  // STAGE 6 (index 5) — Chapter II Finale: The Broken Clocktower (3840px)
  // Architecture: Vertical gear-shafts, triple moving brass mechanisms, high belfry & Spire Arena
  // =========================================================================
  {
    index: 5,
    titleAr: 'الفصل ٢ · برج الساعة المكسور',
    titleEn: 'Chapter II · The Broken Clocktower',
    width: 3840,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'silent_kingdom',
    platforms: [
      mkP(0, 272, 400, 88, 'wood'),
      mkP(180, 200, 128, 16, 'oneway'),
      // First Gear Shaft (440..1020)
      mkP(450, 228, 96, 16, 'oneway'),
      mkP(760, 176, 112, 16, 'oneway'),
      // Mid Escapement Gallery (960..1580)
      mkP(960, 272, 620, 88, 'wood'),
      mkP(1040, 196, 144, 16, 'oneway'),
      mkP(1160, 132, 176, 16, 'oneway'),
      mkP(1392, 184, 144, 16, 'oneway'),
      // Twin Moving Pendulum Chasm (1620..2260)
      mkP(1900, 200, 96, 16, 'oneway'),
      // Upper Belfry & Pendulum Platform (2260..2940)
      mkP(2260, 272, 680, 88, 'wood'),
      mkP(2340, 196, 160, 16, 'oneway'),
      mkP(2560, 132, 160, 16, 'oneway'),
      // Clocktower Spire Boss Arena (2990..3840)
      mkP(2990, 256, 850, 104, 'wood'),
      mkP(3120, 184, 112, 16, 'oneway'),
      mkP(3480, 184, 112, 16, 'oneway'),
      mkP(3300, 128, 112, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(600, 212, 80, 580, 710, 176, 236, 1.8, 0),
      mkM(1650, 212, 80, 1630, 1820, 184, 224, 1.9, 0.7),
      mkM(2060, 212, 80, 2040, 2180, 172, 236, 1.9, 2.0),
    ],
    breakables: [
      mkB('s6_b1', 'crate', 340, 252, 8, 0),
      mkB('s6_b2', 'fragile_plank', 1296, 184, 0, 0),
      mkB('s6_b3', 'cursed_barrel', 1480, 164, 12, 20),
      mkB('s6_b4', 'crate', 1488, 252, 8, 12),
      mkB('s6_b5', 'fragile_plank', 2500, 192, 0, 0),
      mkB('s6_b6', 'cursed_barrel', 2840, 252, 12, 20),
    ],
    ladders: [
      { x: 1080, y: 196, h: 76 },
      { x: 1216, y: 132, h: 64 },
      { x: 2400, y: 196, h: 76 },
    ],
    hazards: [
      { x: 1120, y: 256, w: 48 },
      { x: 1340, y: 256, w: 48 },
      { x: 2640, y: 256, w: 48 },
    ],
    enemies: [
      mkE('s6_e1', 'plague_berserker', 240, 236, 140, 325),
      mkE('s6_e2', 'void_acolyte', 680, 118, 520, 860),
      mkE('s6_e3', 'hollow_creature', 1020, 244, 975, 1110),
      mkE('s6_e4', 'abyssal_marksman', 1220, 100, 1170, 1325),
      mkE('s6_e5', 'iron_juggernaut', 1440, 232, 1400, 1560),
      mkE('s6_e6', 'flying_shadow', 1940, 110, 1720, 2180),
      mkE('s6_e7', 'cursed_guardian', 2380, 234, 2290, 2590),
      mkE('s6_e8', 'plague_berserker', 2740, 236, 2700, 2830),
    ],
    coins: [
      { x: 488, y: 208 }, { x: 632, y: 164 }, { x: 800, y: 156 },
      { x: 1200, y: 112 }, { x: 1232, y: 112 },
      { x: 1936, y: 180 }, { x: 2620, y: 112 }, { x: 2652, y: 112 },
      { x: 3164, y: 164 }, { x: 3524, y: 164 },
    ],
    chests: [
      { id: 's6_c1', x: 1300, y: 118, coins: 50, heal: 40 },
      { id: 's6_c2', x: 2680, y: 118, coins: 60, heal: 50 },
    ],
    checkpoints: [
      { id: 's6_cp1', x: 992, y: 248 },
      { id: 's6_cp2', x: 2292, y: 248 },
    ],
    lore: [],
    triggers: [],
    bossArena: {
      triggerX: 3080,
      leftWallX: 3000,
      rightWallX: 3800,
      bossSpawnX: 3600,
      bossSpawnY: 194,
      bossKind: 'clock_warden',
      bossHp: 620,
      rewardItemId: 'clockwork_key',
      nameAr: 'حارس الساعة',
      nameEn: 'The Clocktower Warden',
      introDialogue: [
        {
          id: 's6_boss_intro',
          speakerId: 'clock',
          speakerAr: 'حارس الساعة',
          speakerEn: 'The Clocktower Warden',
          textAr: 'عقارب الزمن لا تعود إلى الوراء يا وريث ألدرك... سأوقف قلبك كما توقفت هذه الساعات!',
          textEn: 'The hands of time never turn back, Aldric’s heir... I shall still your heart as these gears were stilled!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's6_i1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'التروس العملاقة متوقفة في الهواء... حارس برج الساعة ينتظرني في القمة.',
        textEn: 'Giant brass gears hang frozen mid-air... The Clocktower Warden waits at the summit.',
        mood: 'danger',
      },
    ],
    victoryDialogue: [
      {
        id: 's6_v1',
        speakerId: 'narrator',
        speakerAr: 'مفتاح برج الساعة',
        speakerEn: 'Clocktower Key',
        textAr: 'دارت العقارب الذهبية لدورةٍ واحدة، وسقط مفتاح الساعة ليفتح الطريق إلى قلعة الأميرال فير.',
        textEn: 'The golden hands turned once, yielding the Clockwork Key to Admiral Veyr’s Citadel.',
        mood: 'memory',
      },
    ],
  },

  // =========================================================================
  // STAGE 7 (index 6) — Chapter III Stage 1: Sunken Royal Prison (3880px)
  // Architecture: Cellblock Tier -> breakable dungeon blockade -> Torture Spike Pit & chain lift -> Execution Courtyard
  // =========================================================================
  {
    index: 6,
    titleAr: 'الفصل ٣ · السجن الملكي الغارق',
    titleEn: 'Chapter III · Sunken Royal Prison',
    width: 3880,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'citadel',
    platforms: [
      mkP(0, 272, 480, 88, 'stone'),
      mkP(200, 196, 160, 16, 'oneway'),
      // Flooded Cellblock Pit with overhead catwalk
      mkP(528, 224, 112, 16, 'oneway'),
      mkP(688, 176, 128, 16, 'oneway'),
      // Iron Cage Gallery (860..1580)
      mkP(860, 272, 720, 88, 'stone'),
      mkP(940, 196, 176, 16, 'oneway'),
      mkP(1180, 136, 176, 16, 'oneway'),
      mkP(1420, 196, 128, 16, 'oneway'),
      // Crimson Torture Abyss & Chain Hoist (1630..2260)
      mkP(1640, 232, 96, 16, 'oneway'),
      mkP(2040, 224, 112, 16, 'oneway'),
      // Dungeon Keepers' Barracks (2220..2940)
      mkP(2220, 272, 720, 88, 'stone'),
      mkP(2340, 192, 160, 16, 'oneway'),
      mkP(2600, 144, 160, 16, 'oneway'),
      // Execution Courtyard Boss Arena (3000..3880)
      mkP(3000, 272, 880, 88, 'stone'),
      mkP(3120, 192, 120, 16, 'oneway'),
      mkP(3500, 192, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(1816, 200, 84, 1790, 1980, 168, 228, 1.8, 0.5),
    ],
    breakables: [
      mkB('s7_b1', 'crate', 404, 252, 8, 0),
      mkB('s7_b2', 'crate', 404, 232, 8, 14),
      mkB('s7_b3', 'cursed_barrel', 1100, 176, 12, 18),
      mkB('s7_b4', 'fragile_plank', 1364, 196, 0, 0),
      mkB('s7_b5', 'crate', 1500, 252, 8, 0),
      mkB('s7_b6', 'cursed_barrel', 2516, 252, 12, 20),
      mkB('s7_b7', 'fragile_plank', 2780, 196, 0, 0),
      mkB('s7_b8', 'crate', 2860, 252, 10, 16),
    ],
    ladders: [
      { x: 992, y: 196, h: 76 },
      { x: 1240, y: 136, h: 60 },
      { x: 2400, y: 192, h: 80 },
    ],
    hazards: [
      { x: 320, y: 256, w: 48 },
      { x: 1120, y: 256, w: 64 },
      { x: 2560, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s7_e1', 'iron_juggernaut', 220, 232, 140, 310),
      mkE('s7_e2', 'void_acolyte', 680, 114, 520, 840),
      mkE('s7_e3', 'plague_berserker', 960, 240, 880, 1100),
      mkE('s7_e4', 'abyssal_marksman', 1240, 104, 1190, 1345),
      mkE('s7_e5', 'cursed_guardian', 1410, 234, 1250, 1550),
      mkE('s7_e6', 'flying_shadow', 1860, 118, 1660, 2120),
      mkE('s7_e7', 'iron_juggernaut', 2380, 232, 2260, 2500),
      mkE('s7_e8', 'plague_berserker', 2700, 236, 2640, 2840),
    ],
    coins: [
      { x: 248, y: 176 }, { x: 568, y: 204 }, { x: 736, y: 156 },
      { x: 1228, y: 116 }, { x: 1260, y: 116 },
      { x: 1850, y: 164 }, { x: 2660, y: 124 }, { x: 2692, y: 124 },
      { x: 3168, y: 172 }, { x: 3548, y: 172 },
    ],
    chests: [
      { id: 's7_c1', x: 1320, y: 122, coins: 55, heal: 45 },
      { id: 's7_c2', x: 2716, y: 130, coins: 65, heal: 50 },
    ],
    checkpoints: [
      { id: 's7_cp1', x: 892, y: 248 },
      { id: 's7_cp2', x: 2256, y: 248 },
    ],
    lore: [],
    triggers: [],
    bossArena: {
      triggerX: 3090,
      leftWallX: 3012,
      rightWallX: 3840,
      bossSpawnX: 3630,
      bossSpawnY: 208,
      bossKind: 'drowned_captain',
      bossHp: 660,
      nameAr: 'جلّاد الأسطول الملعون',
      nameEn: 'Cursed Fleet Executioner',
      introDialogue: [
        {
          id: 's7_boss_intro',
          speakerId: 'captain',
          speakerAr: 'جلّاد الأسطول الملعون',
          speakerEn: 'Cursed Fleet Executioner',
          textAr: 'هنا ألقى الأميرال فير الحرس المخلصين للملك... وهنا سينضم وريثهم إليهم!',
          textEn: 'Here Veyr cast the King’s loyal guard in chains... and here their heir joins them!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's7_i1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'السلاسل والزنزانات مغمورة بمياهٍ قرمزية... كم من المخلصين سقطوا هنا ليلة الخيانة؟',
        textEn: 'Chains and cells flooded by crimson tide... How many loyal knights fell here on the night of betrayal?',
        mood: 'memory',
      },
    ],
    victoryDialogue: [
      {
        id: 's7_v1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'ارقدوا بسلام يا حراس والدي... سأحمل خيانتهم على حدّ سيفي إلى فير نفسه.',
        textEn: 'Rest in peace, my father’s guard... I carry your vengeance straight to Veyr.',
        mood: 'quiet',
      },
    ],
  },

  // =========================================================================
  // STAGE 8 (index 7) — Chapter III Stage 2: Bridge of Betrayal (3920px)
  // Architecture: Long burning bridge spans, fragile charred planks, twin moving siege lifts & Citadel Gate Arena
  // =========================================================================
  {
    index: 7,
    titleAr: 'الفصل ٣ · جسر الخيانة المشتعل',
    titleEn: 'Chapter III · Bridge of Betrayal',
    width: 3920,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'citadel',
    platforms: [
      mkP(0, 272, 440, 88, 'wood'),
      mkP(200, 196, 128, 16, 'oneway'),
      // First Charred Span with Fragile Planks
      mkP(492, 240, 96, 16, 'oneway'),
      mkP(760, 200, 112, 16, 'oneway'),
      // Central Watchtower Span (920..1600)
      mkP(920, 272, 680, 88, 'wood'),
      mkP(1020, 196, 160, 16, 'oneway'),
      mkP(1160, 132, 192, 16, 'oneway'),
      mkP(1400, 196, 144, 16, 'oneway'),
      // Broken Siege Gap (1650..2300)
      mkP(1910, 204, 112, 16, 'oneway'),
      // Inner Bridgehead Bastion (2280..2980)
      mkP(2280, 272, 700, 88, 'wood'),
      mkP(2380, 192, 160, 16, 'oneway'),
      mkP(2640, 140, 160, 16, 'oneway'),
      // Citadel Gatehouse Boss Arena (3040..3920)
      mkP(3040, 264, 880, 96, 'stone'),
      mkP(3160, 188, 120, 16, 'oneway'),
      mkP(3540, 188, 120, 16, 'oneway'),
      mkP(3350, 136, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(1680, 224, 80, 1650, 1850, 208, 228, 2.0, 0),
      mkM(2080, 220, 80, 2060, 2220, 184, 232, 1.9, 1.4),
    ],
    breakables: [
      mkB('s8_b1', 'fragile_plank', 636, 220, 0, 0),
      mkB('s8_b2', 'cursed_barrel', 376, 252, 10, 16),
      mkB('s8_b3', 'crate', 1240, 252, 8, 0),
      mkB('s8_b4', 'cursed_barrel', 1480, 176, 12, 20),
      mkB('s8_b5', 'fragile_plank', 2560, 188, 0, 0),
      mkB('s8_b6', 'crate', 2890, 252, 10, 16),
      mkB('s8_b7', 'cursed_barrel', 3080, 244, 12, 22),
    ],
    ladders: [
      { x: 1064, y: 196, h: 76 },
      { x: 1224, y: 132, h: 64 },
      { x: 2436, y: 192, h: 80 },
    ],
    hazards: [
      { x: 1120, y: 256, w: 64 },
      { x: 1360, y: 256, w: 48 },
      { x: 2620, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s8_e1', 'cursed_guardian', 220, 234, 140, 340),
      mkE('s8_e2', 'void_acolyte', 640, 114, 500, 860),
      mkE('s8_e3', 'plague_berserker', 980, 240, 935, 1105),
      mkE('s8_e4', 'abyssal_marksman', 1240, 100, 1175, 1340),
      mkE('s8_e5', 'iron_juggernaut', 1460, 232, 1420, 1580),
      mkE('s8_e6', 'void_acolyte', 1940, 112, 1720, 2180),
      mkE('s8_e7', 'cursed_guardian', 2400, 234, 2300, 2600),
      mkE('s8_e8', 'abyssal_marksman', 2740, 236, 2695, 2875),
    ],
    coins: [
      { x: 248, y: 176 }, { x: 528, y: 220 }, { x: 804, y: 180 },
      { x: 1224, y: 112 }, { x: 1256, y: 112 },
      { x: 1952, y: 184 }, { x: 2700, y: 120 }, { x: 2732, y: 120 },
      { x: 3208, y: 168 }, { x: 3588, y: 168 },
    ],
    chests: [
      { id: 's8_c1', x: 1316, y: 118, coins: 60, heal: 45 },
      { id: 's8_c2', x: 2760, y: 126, coins: 65, heal: 50 },
    ],
    checkpoints: [
      { id: 's8_cp1', x: 948, y: 248 },
      { id: 's8_cp2', x: 2316, y: 248 },
    ],
    lore: [
      { id: 's8_l1', x: 1552, y: 250, loreKey: 'betrayal_ledger' },
    ],
    triggers: [],
    bossArena: {
      triggerX: 3130,
      leftWallX: 3052,
      rightWallX: 3880,
      bossSpawnX: 3670,
      bossSpawnY: 202,
      bossKind: 'shore_warden',
      bossHp: 720,
      nameAr: 'نائب الأميرال القرمزي',
      nameEn: 'The Crimson Vice-Admiral',
      introDialogue: [
        {
          id: 's8_boss_intro',
          speakerId: 'warden',
          speakerAr: 'نائب الأميرال القرمزي',
          speakerEn: 'The Crimson Vice-Admiral',
          textAr: 'لن تعبر الجسر نحو القلعة حيًا! سنسقي هذا اللهب القرمزي بدم الوريث!',
          textEn: 'You shall not cross into the Citadel alive! We quench this crimson blaze in royal blood!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's8_i1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'الجسر المؤدي للقلعة ما زال يشتعل بنارٍ سوداء... الأميرال فير يعلم أنني قادم.',
        textEn: 'The citadel causeway still smolders with dark fire... Veyr knows I am coming.',
        mood: 'danger',
      },
    ],
    victoryDialogue: [
      {
        id: 's8_v1',
        speakerId: 'narrator',
        speakerAr: 'بوابة القلعة',
        speakerEn: 'Citadel Gates',
        textAr: 'سقط حارس الجسر المشتعل، وانفتحت بوابات القلعة الحمراء أمام الوريث الأخير.',
        textEn: 'The burning bridge sentinel fell, leaving the crimson Citadel gates wide before the Last Heir.',
        mood: 'memory',
      },
    ],
  },

  // =========================================================================
  // STAGE 9 (index 8) — Chapter III Finale: Admiral Veyr's Citadel (4000px)
  // Architecture: Battlements -> two-tier War Armory -> twin war-lifts -> Throne Rampart Arena
  // =========================================================================
  {
    index: 8,
    titleAr: 'الفصل ٣ · قلعة الأميرال فير',
    titleEn: 'Chapter III · Admiral Veyr’s Citadel',
    width: 4000,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'citadel',
    platforms: [
      mkP(0, 272, 480, 88, 'stone'),
      mkP(200, 196, 144, 16, 'oneway'),
      // Outer Rampart Chasm
      mkP(540, 224, 96, 16, 'oneway'),
      mkP(688, 176, 112, 16, 'oneway'),
      // War Armory & Crimson Magazine (860..1680)
      mkP(860, 272, 820, 88, 'stone'),
      mkP(960, 192, 192, 16, 'oneway'),
      mkP(1220, 132, 192, 16, 'oneway'),
      mkP(1480, 192, 144, 16, 'oneway'),
      // Citadel Twin War-Lifts (1720..2360)
      mkP(1980, 188, 104, 16, 'oneway'),
      // Inner Sanctum Steps (2340..3040)
      mkP(2340, 272, 700, 88, 'stone'),
      mkP(2440, 192, 160, 16, 'oneway'),
      mkP(2680, 136, 176, 16, 'oneway'),
      // Admiral Veyr Boss Rampart (3100..4000)
      mkP(3100, 256, 900, 104, 'stone'),
      mkP(3240, 184, 120, 16, 'oneway'),
      mkP(3640, 184, 120, 16, 'oneway'),
      mkP(3440, 128, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(1760, 220, 84, 1740, 1920, 180, 232, 2.0, 0),
      mkM(2148, 220, 84, 2128, 2280, 176, 232, 2.0, 1.5),
    ],
    breakables: [
      mkB('s9_b1', 'cursed_barrel', 404, 252, 10, 16),
      mkB('s9_b2', 'crate', 1100, 252, 8, 0),
      mkB('s9_b3', 'cursed_barrel', 1124, 252, 12, 20),
      mkB('s9_b4', 'fragile_plank', 1420, 184, 0, 0),
      mkB('s9_b5', 'crate', 1550, 252, 10, 14),
      mkB('s9_b6', 'cursed_barrel', 2940, 252, 12, 22),
      mkB('s9_b7', 'crate', 2964, 252, 10, 0),
    ],
    ladders: [
      { x: 1024, y: 192, h: 80 },
      { x: 1280, y: 132, h: 60 },
      { x: 2496, y: 192, h: 80 },
    ],
    hazards: [
      { x: 1180, y: 256, w: 64 },
      { x: 1420, y: 256, w: 64 },
      { x: 2660, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s9_e1', 'iron_juggernaut', 230, 232, 150, 360),
      mkE('s9_e2', 'void_acolyte', 680, 114, 520, 840),
      mkE('s9_e3', 'plague_berserker', 960, 240, 880, 1160),
      mkE('s9_e4', 'abyssal_marksman', 1280, 100, 1230, 1395),
      mkE('s9_e5', 'hollow_creature', 1540, 244, 1500, 1660),
      mkE('s9_e6', 'void_acolyte', 2020, 108, 1780, 2280),
      mkE('s9_e7', 'cursed_guardian', 2460, 234, 2360, 2640),
      mkE('s9_e8', 'iron_juggernaut', 2800, 232, 2740, 2920),
    ],
    coins: [
      { x: 248, y: 176 }, { x: 580, y: 204 }, { x: 736, y: 156 },
      { x: 1272, y: 112 }, { x: 1304, y: 112 },
      { x: 2024, y: 168 }, { x: 2744, y: 116 }, { x: 2776, y: 116 },
      { x: 3288, y: 164 }, { x: 3688, y: 164 },
    ],
    chests: [
      { id: 's9_c1', x: 1372, y: 118, coins: 65, heal: 50 },
      { id: 's9_c2', x: 2816, y: 122, coins: 75, heal: 55 },
    ],
    checkpoints: [
      { id: 's9_cp1', x: 896, y: 248 },
      { id: 's9_cp2', x: 2376, y: 248 },
    ],
    lore: [],
    triggers: [],
    bossArena: {
      triggerX: 3200,
      leftWallX: 3112,
      rightWallX: 3960,
      bossSpawnX: 3740,
      bossSpawnY: 194,
      bossKind: 'admiral_veyr',
      bossHp: 790,
      rewardItemId: 'veyr_insignia',
      nameAr: 'الأميرال فير',
      nameEn: 'Admiral Veyr',
      introDialogue: [
        {
          id: 's9_boss_intro',
          speakerId: 'veyr',
          speakerAr: 'الأميرال فير',
          speakerEn: 'Admiral Veyr',
          textAr: 'أخيرًا عاد الفتى الذي نجى من المذبحة! أبوك ألدرك كان ضعيفًا، وأنا من صنع هذا المجد الغارق!',
          textEn: 'At last the boy who slipped my grasp returns! Your father Aldric was weak—I claimed the Tide’s power!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's9_i1',
        speakerId: 'veyr',
        speakerAr: 'الأميرال فير',
        speakerEn: 'Admiral Veyr',
        textAr: 'تقدّم يا ابن ألدرك... دعنا نرَ إن كان نصل الوريث يصمد أمام سيف خائن أسترافال!',
        textEn: 'Step forward, son of Aldric... Let us see if the heir’s cutlass endures the hand that drowned Astraval!',
        mood: 'danger',
      },
    ],
    victoryDialogue: [
      {
        id: 's9_v1',
        speakerId: 'veyr',
        speakerAr: 'الأميرال فير',
        speakerEn: 'Admiral Veyr',
        textAr: 'مستحيل... لهب الفراغ... في يديك؟ اسمعني يا فتى: الختم انكسر في قاعة العرش... وقلب المدّ لم يعد يطيع أحدًا!',
        textEn: 'Impossible... the Hollow Flame answers you?! Hear me, heir: the seal broke in the Throne Hall... and the Tide Heart obeys no master!',
        mood: 'memory',
      },
      {
        id: 's9_v2',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'انتهى عصرك يا فير. والآن إلى القصر الملكي المفقود.',
        textEn: 'Your reign ends here, Veyr. Now—to the Lost Royal Palace.',
        mood: 'quiet',
      },
    ],
  },

  // =========================================================================
  // STAGE 10 (index 9) — Chapter IV Stage 1: Royal Palace Ruins (4040px)
  // Architecture: Shattered Colonnades -> Collapsed Banquet Ceiling -> Void Dais Lift -> Atrium Arena
  // =========================================================================
  {
    index: 9,
    titleAr: 'الفصل ٤ · أنقاض القصر الملكي',
    titleEn: 'Chapter IV · Royal Palace Ruins',
    width: 4040,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'void_throne',
    platforms: [
      mkP(0, 272, 460, 88, 'stone'),
      mkP(184, 196, 144, 16, 'oneway'),
      // Broken Palace Pillars
      mkP(512, 232, 96, 16, 'oneway'),
      mkP(656, 180, 112, 16, 'oneway'),
      mkP(816, 140, 112, 16, 'oneway'),
      // Collapsed Royal Banquet Hall (960..1760)
      mkP(960, 272, 800, 88, 'stone'),
      mkP(1040, 192, 192, 16, 'oneway'),
      mkP(1312, 136, 192, 16, 'oneway'),
      mkP(1560, 192, 160, 16, 'oneway'),
      // Abyssal Courtyard Rift (1820..2400)
      mkP(2040, 200, 112, 16, 'oneway'),
      // Queen's Gallery & Library Terrace (2380..3080)
      mkP(2380, 272, 700, 88, 'stone'),
      mkP(2480, 192, 160, 16, 'oneway'),
      mkP(2720, 136, 176, 16, 'oneway'),
      // Royal Atrium Boss Arena (3140..4040)
      mkP(3140, 272, 900, 88, 'stone'),
      mkP(3280, 192, 120, 16, 'oneway'),
      mkP(3680, 192, 120, 16, 'oneway'),
      mkP(3480, 132, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(1820, 212, 84, 1800, 1980, 176, 236, 2.0, 0),
      mkM(2200, 212, 84, 2180, 2320, 180, 232, 2.0, 1.2),
    ],
    breakables: [
      mkB('s10_b1', 'crate', 384, 252, 8, 12),
      mkB('s10_b2', 'fragile_plank', 1244, 188, 0, 0),
      mkB('s10_b3', 'cursed_barrel', 1432, 116, 14, 22),
      mkB('s10_b4', 'crate', 1640, 252, 10, 0),
      mkB('s10_b5', 'fragile_plank', 2652, 188, 0, 0),
      mkB('s10_b6', 'cursed_barrel', 2980, 252, 14, 24),
    ],
    ladders: [
      { x: 1096, y: 192, h: 80 },
      { x: 1360, y: 136, h: 56 },
      { x: 2536, y: 192, h: 80 },
    ],
    hazards: [
      { x: 1200, y: 256, w: 64 },
      { x: 1460, y: 256, w: 64 },
      { x: 2680, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s10_e1', 'iron_juggernaut', 230, 232, 140, 350),
      mkE('s10_e2', 'void_acolyte', 720, 100, 520, 920),
      mkE('s10_e3', 'plague_berserker', 1020, 240, 975, 1185),
      mkE('s10_e4', 'abyssal_marksman', 1360, 104, 1320, 1490),
      mkE('s10_e5', 'cursed_guardian', 1580, 234, 1540, 1740),
      mkE('s10_e6', 'void_acolyte', 2080, 110, 1840, 2320),
      mkE('s10_e7', 'iron_juggernaut', 2460, 232, 2400, 2665),
      mkE('s10_e8', 'plague_berserker', 2840, 236, 2760, 2960),
    ],
    coins: [
      { x: 232, y: 176 }, { x: 548, y: 212 }, { x: 700, y: 160 }, { x: 860, y: 120 },
      { x: 1372, y: 116 }, { x: 2088, y: 180 }, { x: 2784, y: 116 },
      { x: 3328, y: 172 }, { x: 3728, y: 172 },
    ],
    chests: [
      { id: 's10_c1', x: 1464, y: 122, coins: 70, heal: 50 },
      { id: 's10_c2', x: 2856, y: 122, coins: 80, heal: 55 },
    ],
    checkpoints: [
      { id: 's10_cp1', x: 996, y: 248 },
      { id: 's10_cp2', x: 2416, y: 248 },
    ],
    lore: [
      { id: 's10_l1', x: 1700, y: 250, loreKey: 'crown_testament' },
    ],
    triggers: [],
    bossArena: {
      triggerX: 3240,
      leftWallX: 3152,
      rightWallX: 4000,
      bossSpawnX: 3780,
      bossSpawnY: 208,
      bossKind: 'clock_warden',
      bossHp: 840,
      nameAr: 'فارس التاج المنسي',
      nameEn: 'Knight of the Forgotten Crown',
      introDialogue: [
        {
          id: 's10_boss_intro',
          speakerId: 'clock',
          speakerAr: 'فارس التاج المنسي',
          speakerEn: 'Knight of the Forgotten Crown',
          textAr: 'تاج أسترافال لا يلمسه إلا من نجا من الفراغ... اختبر عزيمتك يا أمير روك!',
          textEn: 'Only one unbroken by the Void may near Astraval’s crown... Stand trial, Prince Rook!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's10_i1',
        speakerId: 'king',
        speakerAr: 'صدى الملك ألدرك',
        speakerEn: 'Echo of King Aldric',
        textAr: 'يا بني... إذا وصلتَ إلى هذه الأعمدة المحطمة، فاعلم أن دماءك وحدها قادرة على تهدئة المدّ.',
        textEn: 'My son... if you walk these shattered colonnades, know that only your blood can calm the Tide.',
        mood: 'memory',
      },
    ],
    victoryDialogue: [
      {
        id: 's10_v1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'صوت والدي يتردد بين الأعمدة... سأمضي أعمق نحو رواق المرايا.',
        textEn: 'My father’s voice lingers in the stone... Onward to the Hall of Dark Mirrors.',
        mood: 'memory',
      },
    ],
  },

  // =========================================================================
  // STAGE 11 (index 10) — Chapter IV Stage 2: Hall of Dark Mirrors (4120px)
  // Architecture: Mirror corridors, alternating floating void walkways, crystal crate alcoves -> Reflection Sanctum
  // =========================================================================
  {
    index: 10,
    titleAr: 'الفصل ٤ · رواق المرايا السوداء',
    titleEn: 'Chapter IV · Hall of Dark Mirrors',
    width: 4120,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'void_throne',
    platforms: [
      mkP(0, 272, 420, 88, 'stone'),
      mkP(184, 192, 144, 16, 'oneway'),
      // Suspended Mirror Walkways (480..1080)
      mkP(480, 224, 128, 16, 'oneway'),
      mkP(860, 176, 128, 16, 'oneway'),
      // Reflected Great Hall (1040..1860)
      mkP(1040, 272, 820, 88, 'stone'),
      mkP(1140, 188, 192, 16, 'oneway'),
      mkP(1400, 126, 208, 16, 'oneway'),
      mkP(1680, 188, 144, 16, 'oneway'),
      // Twin Astral Mirror Bridges (1920..2480)
      mkP(2140, 196, 112, 16, 'oneway'),
      // Inner Reflection Vault (2440..3140)
      mkP(2440, 272, 700, 88, 'stone'),
      mkP(2540, 188, 160, 16, 'oneway'),
      mkP(2780, 130, 176, 16, 'oneway'),
      // Reflection Sanctum Boss Arena (3200..4120)
      mkP(3200, 256, 920, 104, 'stone'),
      mkP(3340, 184, 120, 16, 'oneway'),
      mkP(3740, 184, 120, 16, 'oneway'),
      mkP(3540, 128, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(660, 200, 84, 640, 800, 172, 224, 2.1, 0),
      mkM(1920, 212, 84, 1900, 2080, 180, 232, 2.1, 0.7),
      mkM(2290, 212, 84, 2270, 2390, 180, 228, 2.1, 2.1),
    ],
    breakables: [
      mkB('s11_b1', 'cursed_barrel', 360, 252, 12, 18),
      mkB('s11_b2', 'crate', 1200, 252, 10, 0),
      mkB('s11_b3', 'fragile_plank', 1336, 180, 0, 0),
      mkB('s11_b4', 'cursed_barrel', 1560, 106, 14, 22),
      mkB('s11_b5', 'crate', 1760, 252, 10, 16),
      mkB('s11_b6', 'fragile_plank', 2712, 184, 0, 0),
      mkB('s11_b7', 'cursed_barrel', 3060, 252, 14, 24),
    ],
    ladders: [
      { x: 1184, y: 188, h: 84 },
      { x: 1456, y: 126, h: 62 },
      { x: 2596, y: 188, h: 84 },
    ],
    hazards: [
      { x: 1280, y: 256, w: 64 },
      { x: 1560, y: 256, w: 64 },
      { x: 2780, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s11_e1', 'plague_berserker', 210, 234, 130, 340),
      mkE('s11_e2', 'void_acolyte', 680, 108, 480, 960),
      mkE('s11_e3', 'iron_juggernaut', 1100, 232, 1060, 1265),
      mkE('s11_e4', 'abyssal_marksman', 1460, 94, 1410, 1590),
      mkE('s11_e5', 'plague_berserker', 1660, 236, 1630, 1840),
      mkE('s11_e6', 'void_acolyte', 2180, 112, 1940, 2400),
      mkE('s11_e7', 'cursed_guardian', 2520, 234, 2460, 2765),
      mkE('s11_e8', 'iron_juggernaut', 2920, 232, 2860, 3040),
    ],
    coins: [
      { x: 232, y: 172 }, { x: 528, y: 204 }, { x: 904, y: 156 },
      { x: 1464, y: 106 }, { x: 1496, y: 106 },
      { x: 2180, y: 176 }, { x: 2844, y: 110 }, { x: 2876, y: 110 },
      { x: 3388, y: 164 }, { x: 3788, y: 164 },
    ],
    chests: [
      { id: 's11_c1', x: 1548, y: 112, coins: 75, heal: 55 },
      { id: 's11_c2', x: 2920, y: 116, coins: 85, heal: 60 },
    ],
    checkpoints: [
      { id: 's11_cp1', x: 1080, y: 248 },
      { id: 's11_cp2', x: 2476, y: 248 },
    ],
    lore: [],
    triggers: [],
    bossArena: {
      triggerX: 3300,
      leftWallX: 3212,
      rightWallX: 4080,
      bossSpawnX: 3860,
      bossSpawnY: 194,
      bossKind: 'admiral_veyr',
      bossHp: 890,
      nameAr: 'ظلّ الملك ألدرك',
      nameEn: 'Shadow of King Aldric',
      introDialogue: [
        {
          id: 's11_boss_intro',
          speakerId: 'king',
          speakerAr: 'ظلّ الملك ألدرك',
          speakerEn: 'Shadow of King Aldric',
          textAr: 'لا تتراجع أمام ذكريات سقوطنا يا روك... اهزم ظلي لتحمل إرث أسترافال كاملًا!',
          textEn: 'Flinch not before the memory of our fall, Rook... Best my shadow and claim Astraval’s full legacy!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's11_i1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'المرايا تعكس ليالي الحصار... وحتى ظلّ والدي محبوسٌ في هذا الفراغ.',
        textEn: 'Black mirrors reflect the siege night... even my father’s shadow is bound inside this rift.',
        mood: 'mystery',
      },
    ],
    victoryDialogue: [
      {
        id: 's11_v1',
        speakerId: 'king',
        speakerAr: 'صدى الملك ألدرك',
        speakerEn: 'Echo of King Aldric',
        textAr: 'باركتُ نصلك يا وريثي... ادخل قاعة العرش المفقود الآن.',
        textEn: 'My blessing rests upon your cutlass, heir... Step now into the Lost Throne Chamber.',
        mood: 'memory',
      },
    ],
  },

  // =========================================================================
  // STAGE 12 (index 11) — Chapter IV Finale: Lost Throne Chamber (4180px)
  // Architecture: Escalating Royal Dais Steps -> twin sanctum lifts -> Reliquary Crates -> Lost Throne Arena
  // =========================================================================
  {
    index: 11,
    titleAr: 'الفصل ٤ · قاعة العرش المفقود',
    titleEn: 'Chapter IV · Lost Throne Chamber',
    width: 4180,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'void_throne',
    platforms: [
      mkP(0, 272, 460, 88, 'stone'),
      mkP(184, 196, 144, 16, 'oneway'),
      // Escalating Royal Steps
      mkP(512, 236, 144, 124, 'stone'),
      mkP(704, 200, 144, 160, 'stone'),
      // Royal Throne Antechamber (900..1800)
      mkP(900, 272, 900, 88, 'stone'),
      mkP(1020, 188, 192, 16, 'oneway'),
      mkP(1296, 124, 208, 16, 'oneway'),
      mkP(1560, 188, 176, 16, 'oneway'),
      // Void Rift Sanctum Lifts (1860..2460)
      mkP(2100, 192, 112, 16, 'oneway'),
      // Crown Guard Courtyard (2440..3180)
      mkP(2440, 272, 740, 88, 'stone'),
      mkP(2560, 188, 160, 16, 'oneway'),
      mkP(2820, 132, 176, 16, 'oneway'),
      // Lost Throne Boss Arena (3240..4180)
      mkP(3240, 256, 940, 104, 'stone'),
      mkP(3380, 184, 120, 16, 'oneway'),
      mkP(3800, 184, 120, 16, 'oneway'),
      mkP(3590, 124, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(1880, 208, 84, 1860, 2040, 176, 228, 2.2, 0),
      mkM(2270, 208, 84, 2250, 2390, 176, 228, 2.2, 1.4),
    ],
    breakables: [
      mkB('s12_b1', 'crate', 380, 252, 10, 14),
      mkB('s12_b2', 'cursed_barrel', 760, 180, 12, 20),
      mkB('s12_b3', 'fragile_plank', 1228, 182, 0, 0),
      mkB('s12_b4', 'crate', 1480, 252, 10, 0),
      mkB('s12_b5', 'cursed_barrel', 1640, 168, 14, 24),
      mkB('s12_b6', 'fragile_plank', 2748, 180, 0, 0),
      mkB('s12_b7', 'cursed_barrel', 3100, 252, 14, 24),
    ],
    ladders: [
      { x: 1080, y: 188, h: 84 },
      { x: 1352, y: 124, h: 64 },
      { x: 2616, y: 188, h: 84 },
    ],
    hazards: [
      { x: 1200, y: 256, w: 64 },
      { x: 1520, y: 256, w: 64 },
      { x: 2800, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s12_e1', 'iron_juggernaut', 230, 232, 140, 350),
      mkE('s12_e2', 'abyssal_marksman', 540, 204, 520, 645),
      mkE('s12_e3', 'plague_berserker', 1000, 240, 920, 1185),
      mkE('s12_e4', 'abyssal_marksman', 1350, 92, 1310, 1490),
      mkE('s12_e5', 'iron_juggernaut', 1620, 232, 1600, 1780),
      mkE('s12_e6', 'void_acolyte', 2140, 104, 1900, 2400),
      mkE('s12_e7', 'cursed_guardian', 2520, 234, 2460, 2780),
      mkE('s12_e8', 'plague_berserker', 2960, 236, 2880, 3080),
    ],
    coins: [
      { x: 560, y: 216 }, { x: 752, y: 180 },
      { x: 1364, y: 104 }, { x: 1396, y: 104 },
      { x: 2140, y: 172 }, { x: 2884, y: 112 }, { x: 2916, y: 112 },
      { x: 3428, y: 164 }, { x: 3848, y: 164 },
    ],
    chests: [
      { id: 's12_c1', x: 1456, y: 110, coins: 80, heal: 55 },
      { id: 's12_c2', x: 2956, y: 118, coins: 90, heal: 60 },
    ],
    checkpoints: [
      { id: 's12_cp1', x: 936, y: 248 },
      { id: 's12_cp2', x: 2476, y: 248 },
    ],
    lore: [],
    triggers: [],
    bossArena: {
      triggerX: 3340,
      leftWallX: 3252,
      rightWallX: 4140,
      bossSpawnX: 3920,
      bossSpawnY: 194,
      bossKind: 'void_warden',
      bossHp: 960,
      rewardItemId: 'void_shard',
      nameAr: 'حارس الفراغ',
      nameEn: 'The Void Throne Warden',
      introDialogue: [
        {
          id: 's12_boss_intro',
          speakerId: 'void',
          speakerAr: 'حارس الفراغ',
          speakerEn: 'The Void Throne Warden',
          textAr: 'العرش المفقود أصبح مذبحًا للفراغ الأبدي... هنا ينكسر آخر ورثة أسترافال!',
          textEn: 'The Lost Throne is now an altar to eternal Void... Here Astraval’s final heir breaks!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's12_i1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'عرش أبي محاطٌ ببوابات الفراغ... خلف هذا الحارس تقبع الهاوية الأخيرة.',
        textEn: 'My father’s throne stands ringed by void rifts... Beyond its warden lies the Final Tide.',
        mood: 'danger',
      },
    ],
    victoryDialogue: [
      {
        id: 's12_v1',
        speakerId: 'narrator',
        speakerAr: 'شظية العرش',
        speakerEn: 'Throne Shard',
        textAr: 'تهشّم حارس الفراغ وتفتحت تحت العرش هوّة المدّ الأخير حيث ينبض قلب المحيط المظلم.',
        textEn: 'The Void Warden shattered, splitting open the abyss beneath the throne toward the Heart of the Tide.',
        mood: 'memory',
      },
    ],
  },

  // =========================================================================
  // STAGE 13 (index 12) — Chapter V Stage 1: Abyss of the Tide Heart (4240px)
  // Architecture: Abyssal Archipelago -> 3 chained void-rafts -> bone-bridges & barrels -> Abyss Edge Arena
  // =========================================================================
  {
    index: 12,
    titleAr: 'الفصل ٥ · هاوية قلب المدّ',
    titleEn: 'Chapter V · Abyss of the Tide Heart',
    width: 4240,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'final_tide',
    platforms: [
      mkP(0, 272, 420, 88, 'stone'),
      mkP(192, 192, 128, 16, 'oneway'),
      // Chained Abyss Archipelago (480..1240)
      mkP(480, 224, 112, 16, 'oneway'),
      mkP(860, 176, 128, 16, 'oneway'),
      // Mid Abyss Isle (1220..1920)
      mkP(1220, 272, 700, 88, 'stone'),
      mkP(1320, 188, 176, 16, 'oneway'),
      mkP(1560, 128, 192, 16, 'oneway'),
      // Twin Void-Raft Strait (1980..2560)
      mkP(2220, 204, 112, 16, 'oneway'),
      // Abyssal Sanctuary Ridge (2540..3240)
      mkP(2540, 272, 700, 88, 'stone'),
      mkP(2640, 188, 160, 16, 'oneway'),
      mkP(2880, 132, 176, 16, 'oneway'),
      // Abyss Edge Boss Arena (3300..4240)
      mkP(3300, 256, 940, 104, 'stone'),
      mkP(3440, 184, 120, 16, 'oneway'),
      mkP(3860, 184, 120, 16, 'oneway'),
      mkP(3650, 124, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(650, 200, 84, 630, 800, 168, 224, 2.2, 0),
      mkM(1040, 212, 84, 1020, 1170, 180, 228, 2.1, 1.1),
      mkM(2000, 212, 84, 1980, 2160, 180, 232, 2.3, 0.4),
      mkM(2360, 212, 84, 2340, 2490, 180, 232, 2.3, 1.8),
    ],
    breakables: [
      mkB('s13_b1', 'cursed_barrel', 360, 252, 12, 20),
      mkB('s13_b2', 'fragile_plank', 1500, 180, 0, 0),
      mkB('s13_b3', 'crate', 1780, 252, 12, 16),
      mkB('s13_b4', 'cursed_barrel', 1804, 252, 14, 24),
      mkB('s13_b5', 'fragile_plank', 2816, 180, 0, 0),
      mkB('s13_b6', 'cursed_barrel', 3160, 252, 16, 26),
    ],
    ladders: [
      { x: 1372, y: 188, h: 84 },
      { x: 1620, y: 128, h: 60 },
      { x: 2696, y: 188, h: 84 },
    ],
    hazards: [
      { x: 1460, y: 256, w: 64 },
      { x: 1700, y: 256, w: 64 },
      { x: 2880, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s13_e1', 'plague_berserker', 220, 236, 140, 345),
      mkE('s13_e2', 'void_acolyte', 720, 108, 500, 1180),
      mkE('s13_e3', 'iron_juggernaut', 1300, 232, 1240, 1445),
      mkE('s13_e4', 'abyssal_marksman', 1620, 96, 1570, 1740),
      mkE('s13_e5', 'plague_berserker', 1600, 240, 1540, 1685),
      mkE('s13_e6', 'void_acolyte', 2240, 104, 1980, 2500),
      mkE('s13_e7', 'iron_juggernaut', 2620, 232, 2560, 2860),
      mkE('s13_e8', 'cursed_guardian', 3020, 234, 2960, 3140),
    ],
    coins: [
      { x: 236, y: 172 }, { x: 528, y: 204 }, { x: 912, y: 156 },
      { x: 1628, y: 108 }, { x: 1660, y: 108 },
      { x: 2260, y: 184 }, { x: 2944, y: 112 }, { x: 2976, y: 112 },
      { x: 3488, y: 164 }, { x: 3908, y: 164 },
    ],
    chests: [
      { id: 's13_c1', x: 1712, y: 114, coins: 85, heal: 60 },
      { id: 's13_c2', x: 3016, y: 118, coins: 95, heal: 65 },
    ],
    checkpoints: [
      { id: 's13_cp1', x: 1256, y: 248 },
      { id: 's13_cp2', x: 2576, y: 248 },
    ],
    lore: [
      { id: 's13_l1', x: 1876, y: 250, loreKey: 'final_seal_prophecy' },
    ],
    triggers: [],
    bossArena: {
      triggerX: 3400,
      leftWallX: 3312,
      rightWallX: 4200,
      bossSpawnX: 3980,
      bossSpawnY: 194,
      bossKind: 'void_warden',
      bossHp: 1040,
      nameAr: 'طليعة المدّ الفارغ',
      nameEn: 'Vanguard of the Hollow Tide',
      introDialogue: [
        {
          id: 's13_boss_intro',
          speakerId: 'void',
          speakerAr: 'طليعة المدّ الفارغ',
          speakerEn: 'Vanguard of the Hollow Tide',
          textAr: 'خطوةٌ واحدة تفصلك عن قلب المدّ... لكن أمواج الهاوية ستبتلع شعلتك قبل الوصول!',
          textEn: 'One stride separates you from the Tide Heart... yet the abyssal surge will drown your ember first!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's13_i1',
        speakerId: 'mira',
        speakerAr: 'ميرا — حارسة المنارة',
        speakerEn: 'Mira — Lighthouse Keeper',
        textAr: 'اسمعني يا روك! نحن عند حافة الهاوية. كل الذكريات التي جمعتها هي سلاحك الأخير.',
        textEn: 'Hear me, Rook! We stand at the abyss’s edge. Every relic and memory you gathered is your final shield.',
        mood: 'memory',
      },
    ],
    victoryDialogue: [
      {
        id: 's13_v1',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'طريق الختم الأبدي أمامي... سأنهي اللعنة الليلة، مهما كان الثمن.',
        textEn: 'The Eternal Seal lies ahead... Tonight I end the curse, whatever the cost.',
        mood: 'quiet',
      },
    ],
  },

  // =========================================================================
  // STAGE 14 (index 13) — Chapter V Finale: The Eternal Seal (4320px)
  // Architecture: Astraval Causeway -> Twin Ascent Spires -> Triple Storm Rifts -> Final Eternal Seal Arena
  // =========================================================================
  {
    index: 13,
    titleAr: 'الفصل ٥ · الختم الأبدي',
    titleEn: 'Chapter V · The Eternal Seal',
    width: 4320,
    height: 360,
    spawnX: 56,
    spawnY: 224,
    theme: 'final_tide',
    platforms: [
      mkP(0, 272, 460, 88, 'stone'),
      mkP(200, 192, 144, 16, 'oneway'),
      // Twin Ascent Spires (512..1180)
      mkP(512, 224, 112, 16, 'oneway'),
      mkP(860, 176, 128, 16, 'oneway'),
      // Outer Seal Bastion (1160..1920)
      mkP(1160, 272, 760, 88, 'stone'),
      mkP(1260, 188, 192, 16, 'oneway'),
      mkP(1520, 128, 208, 16, 'oneway'),
      // Triple Storm-Rift Crossing (1980..2640)
      mkP(2240, 196, 128, 16, 'oneway'),
      // Sanctum Prelude (2620..3320)
      mkP(2620, 272, 700, 88, 'stone'),
      mkP(2720, 188, 176, 16, 'oneway'),
      mkP(2960, 128, 176, 16, 'oneway'),
      // Grand Eternal Seal Arena (3380..4320)
      mkP(3380, 256, 940, 104, 'stone'),
      mkP(3520, 184, 120, 16, 'oneway'),
      mkP(3940, 184, 120, 16, 'oneway'),
      mkP(3730, 124, 120, 16, 'oneway'),
    ],
    movingPlatforms: [
      mkM(680, 200, 84, 660, 810, 168, 224, 2.3, 0),
      mkM(2000, 212, 84, 1980, 2180, 176, 232, 2.4, 0.5),
      mkM(2420, 212, 84, 2400, 2560, 176, 232, 2.4, 1.9),
    ],
    breakables: [
      mkB('s14_b1', 'cursed_barrel', 392, 252, 14, 22),
      mkB('s14_b2', 'crate', 1420, 252, 12, 16),
      mkB('s14_b3', 'fragile_plank', 1456, 182, 0, 0),
      mkB('s14_b4', 'cursed_barrel', 1840, 252, 16, 26),
      mkB('s14_b5', 'fragile_plank', 2904, 182, 0, 0),
      mkB('s14_b6', 'cursed_barrel', 3240, 252, 18, 30),
      mkB('s14_b7', 'crate', 3264, 252, 14, 20),
    ],
    ladders: [
      { x: 1320, y: 188, h: 84 },
      { x: 1580, y: 128, h: 60 },
      { x: 2784, y: 188, h: 84 },
    ],
    hazards: [
      { x: 1480, y: 256, w: 64 },
      { x: 1740, y: 256, w: 64 },
      { x: 2940, y: 256, w: 64 },
    ],
    enemies: [
      mkE('s14_e1', 'iron_juggernaut', 230, 232, 140, 360),
      mkE('s14_e2', 'void_acolyte', 720, 108, 520, 1120),
      mkE('s14_e3', 'plague_berserker', 1240, 236, 1180, 1405),
      mkE('s14_e4', 'abyssal_marksman', 1580, 96, 1530, 1710),
      mkE('s14_e5', 'iron_juggernaut', 1640, 232, 1560, 1730),
      mkE('s14_e6', 'void_acolyte', 2280, 104, 2000, 2580),
      mkE('s14_e7', 'plague_berserker', 2700, 236, 2640, 2925),
      mkE('s14_e8', 'cursed_guardian', 3080, 234, 3020, 3220),
    ],
    coins: [
      { x: 248, y: 172 }, { x: 556, y: 204 }, { x: 912, y: 156 },
      { x: 1600, y: 108 }, { x: 1632, y: 108 },
      { x: 2292, y: 176 }, { x: 3032, y: 108 }, { x: 3064, y: 108 },
      { x: 3568, y: 164 }, { x: 3988, y: 164 },
    ],
    chests: [
      { id: 's14_c1', x: 1684, y: 114, coins: 100, heal: 70 },
      { id: 's14_c2', x: 3096, y: 114, coins: 120, heal: 80 },
    ],
    checkpoints: [
      { id: 's14_cp1', x: 1196, y: 248 },
      { id: 's14_cp2', x: 2656, y: 248 },
    ],
    lore: [],
    triggers: [],
    bossArena: {
      triggerX: 3480,
      leftWallX: 3392,
      rightWallX: 4280,
      bossSpawnX: 4050,
      bossSpawnY: 192,
      bossKind: 'tide_heart',
      bossHp: 1160,
      rewardItemId: 'tide_heart_seal',
      nameAr: 'قلب المدّ',
      nameEn: 'Heart of the Tide',
      introDialogue: [
        {
          id: 's14_boss_intro',
          speakerId: 'heart',
          speakerAr: 'قلب المدّ',
          speakerEn: 'Heart of the Tide',
          textAr: 'أنا المحيط الذي ابتلع أسترافال، وأنا لعنة فير وخوف ألدرك... أتظن نصلًا فانيًا قادرًا على ختم الأبدية؟!',
          textEn: 'I am the sea that swallowed Astraval—Veyr’s curse and Aldric’s dread... You dare seal eternity with mortal steel?!',
          mood: 'danger',
        },
      ],
    },
    introDialogue: [
      {
        id: 's14_i1',
        speakerId: 'narrator',
        speakerAr: 'الختم الأبدي',
        speakerEn: 'The Eternal Seal',
        textAr: 'في قلب العاصفة المتجمدة، ينبض كيانٌ هائل بالدم والفراغ... آخر عقبة بين الظلام وفجر أسترافال.',
        textEn: 'At the storm’s core pulses a titan of crimson tide and void... the final barrier before Astraval’s dawn.',
        mood: 'mystery',
      },
      {
        id: 's14_i2',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'أنا روك، الوريث الأخير لأسترافال... وباسمي أُعيد هذا البحر إلى السكون!',
        textEn: 'I am Rook, the Last Heir of Astraval... and by my crest, this abyss returns to stillness!',
        mood: 'danger',
      },
    ],
    victoryDialogue: [
      {
        id: 's14_v1',
        speakerId: 'narrator',
        speakerAr: 'الوريث الأخير',
        speakerEn: 'The Last Heir',
        textAr: 'غرس روك نصله المشتعل بلهب الفراغ في نواة قلب المدّ، فانفجر الضوء الفضي ليبدّد الضباب الملعون عن البحار السبعة.',
        textEn: 'Rook drove his Hollow-lit cutlass into the Heart of the Tide; silver light shattered the storm across the seven seas.',
        mood: 'memory',
      },
      {
        id: 's14_v2',
        speakerId: 'mira',
        speakerAr: 'ميرا — حارسة المنارة',
        speakerEn: 'Mira — Lighthouse Keeper',
        textAr: 'هدأت الأمواج أخيرًا يا روك... لقد أنقذتَ أسترافال وبقيتَ رمزها الخالد: الوريث الأخير.',
        textEn: 'The waters rest at last, Rook... You saved Astraval and stand eternal as the Last Heir.',
        mood: 'memory',
      },
      {
        id: 's14_v3',
        speakerId: 'rook',
        speakerAr: 'روك',
        speakerEn: 'Rook',
        textAr: 'الفجر يشرق على الشاطئ المنسي... لم تعد أسترافال مجرد ذكرى غارقة بعد اليوم.',
        textEn: 'Dawn breaks over the Forgotten Shore... Astraval is a sunken ghost no more.',
        mood: 'quiet',
      },
    ],
  },
];
