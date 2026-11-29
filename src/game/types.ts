export type GameScreenState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'CHAPTER_CLEAR'
  | 'GAME_OVER'
  | 'VICTORY';

export type Language = 'ar' | 'en';

export type GraphicsQuality = 'high' | 'medium' | 'low';

export type DifficultyMode = 'normal' | 'hard' | 'nightmare';

export type WeaponId =
  | 'rook_cutlass'
  | 'storm_rapier'
  | 'abyssal_cleaver'
  | 'astraval_moonblade';

export interface WeaponDef {
  id: WeaponId;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  statsAr: string;
  statsEn: string;
  cost: number;
  damageMult: number;
  speedMult: number;
  reachBonus: number;
  arcColor: string;
  launchesCrescent?: boolean;
}

export type StageRankGrade = 'S' | 'A' | 'B' | 'C';

export interface StageRankRecord {
  rank: StageRankGrade;
  bestTimeSec: number;
  maxCombo: number;
  noDamage: boolean;
}

export interface AchievementDef {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  rewardCoins: number;
}

export interface TouchHudOffsets {
  dpadX: number;
  dpadY: number;
  actionsX: number;
  actionsY: number;
}

export interface GameSettings {
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  graphics: GraphicsQuality;
  touchControls: 'auto' | 'on' | 'off';
  touchScale: number; // 0.8..1.3
  sensitivity: number; // 0.7..1.4
  language: Language;
  screenShake?: boolean;
  difficulty?: DifficultyMode;
  touchOffsets?: TouchHudOffsets;
}

export type RookAnimState =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'attack1'
  | 'attack2'
  | 'attack3'
  | 'hurt'
  | 'death'
  | 'climb'
  | 'special';

export type EnemyKind =
  | 'forgotten_pirate'
  | 'hollow_creature'
  | 'cursed_guardian'
  | 'flying_shadow'
  | 'abyssal_marksman'
  | 'plague_berserker'
  | 'iron_juggernaut'
  | 'void_acolyte'
  | 'shore_warden'
  | 'drowned_captain'
  | 'clock_warden'
  | 'admiral_veyr'
  | 'void_warden'
  | 'tide_heart';

export type LevelTheme =
  | 'shore'
  | 'ship'
  | 'silent_kingdom'
  | 'citadel'
  | 'void_throne'
  | 'final_tide';

export type ActiveSkillId = 'dash' | 'flame' | 'burst' | 'shadowForm';

export interface DevCheatsState {
  godMode: boolean;
  oneHitKill: boolean;
  infiniteSkills: boolean;
  speedMultiplier: number; // 1 = normal, 1.5 = turbo
}

export type DevCommandAction =
  | { type: 'add_coins'; amount: number }
  | { type: 'heal_full' }
  | { type: 'max_upgrades' }
  | { type: 'unlock_double_jump' }
  | { type: 'warp_level'; levelIndex: number; toBoss?: boolean }
  | { type: 'kill_boss' }
  | { type: 'trigger_shadow_form' };

export interface DialogueLine {
  id: string;
  speakerId:
    | 'rook'
    | 'mira'
    | 'edric'
    | 'captain'
    | 'warden'
    | 'clock'
    | 'veyr'
    | 'void'
    | 'heart'
    | 'king'
    | 'narrator';
  speakerAr: string;
  speakerEn: string;
  textAr: string;
  textEn: string;
  mood?: 'mystery' | 'memory' | 'danger' | 'quiet';
}

export interface InventoryItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  type: 'relic' | 'quest' | 'consumable';
  icon: 'ring' | 'feather' | 'lantern' | 'scroll';
}

export interface BestiaryEntry {
  kind: EnemyKind;
  category: 'minion' | 'boss';
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  hp: number;
  damage: number;
  threatRating: 1 | 2 | 3 | 4 | 5;
  habitatAr: string;
  habitatEn: string;
  abilitiesAr: string;
  abilitiesEn: string;
  loreAr: string;
  loreEn: string;
}

export interface PlayerUpgrades {
  bladeLevel: number;
  vitalityLevel: number;
  flameLevel: number;
  agilityLevel: number;
}

export type WeatherMode = 'ash_snow' | 'light_rain';

export interface ParticleSpawnInput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  drag?: number;
  kind?: 'spark' | 'wisp' | 'shard' | 'smoke' | 'snow' | 'rain';
  alpha?: number;
  streakY?: number;
}

export interface SaveData {
  unlockedLevel: number; // 0..13
  completedLevels: number[];
  coins: number;
  discoveredLore: string[];
  inventory: string[];
  doubleJumpUnlocked: boolean;
  upgrades?: PlayerUpgrades;
  encounteredEnemies?: EnemyKind[];
  bestiaryKills?: Partial<Record<EnemyKind, number>>;
  potions?: number;
  unlockedWeapons?: WeaponId[];
  equippedWeapon?: WeaponId;
  unlockedAchievements?: string[];
  stageRanks?: Partial<Record<number, StageRankRecord>>;
  ngPlusLevel?: number;
  bossRushBestSec?: number;
  totalParries?: number;
  totalCratesBroken?: number;
  lastCheckpoint?: {
    levelIndex: number;
    x: number;
    y: number;
  };
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  coins: number;
  potions: number;
  parryCooldown: number;
  parryMaxCooldown: number;
  parryActive: number;
  equippedWeapon: WeaponId;
  dashCooldown: number;
  dashMaxCooldown: number;
  hollowFlameCooldown: number;
  hollowFlameMaxCooldown: number;
  hollowFlameActive: number;
  burstCooldown: number;
  burstMaxCooldown: number;
  burstActive: number;
  shadowFormCooldown: number;
  shadowFormMaxCooldown: number;
  shadowFormActive: number;
  shadowFormDuration: number;
  doubleJumpUnlocked: boolean;
  levelIndex: number;
  levelTitleAr: string;
  levelTitleEn: string;
  checkpointNoticeTimer: number;
  checkpointMessageAr: string;
  checkpointMessageEn: string;
  boss: {
    active: boolean;
    nameAr: string;
    nameEn: string;
    hp: number;
    maxHp: number;
    phase: 1 | 2;
  } | null;
  nearInteractable: {
    type: 'chest' | 'lore' | 'mira' | 'exit';
    labelAr: string;
    labelEn: string;
  } | null;
  nearLadder: boolean;
  comboHits: number;
  comboStep: number;
  comboTimer: number;
  stageTimeSec: number;
  stageDamageCount: number;
  stageMaxCombo: number;
  lastStageRank?: StageRankRecord | null;
  bossRush?: {
    active: boolean;
    round: number;
    totalRounds: number;
    elapsedSec: number;
  } | null;
  gamepadConnected?: boolean;
  inventoryIds: string[];
  discoveredLoreIds: string[];
}

export interface TouchInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  attackJustPressed: boolean;
  specialJustPressed: boolean;
  burstJustPressed: boolean;
  shadowFormJustPressed: boolean;
  interactJustPressed: boolean;
  dashJustPressed: boolean;
  parryJustPressed: boolean;
  potionJustPressed: boolean;
}

export interface PlayerVelocityStepContext {
  vx: number;
  dir: number; // -1, 0, 1
  grounded: boolean;
  attacking: boolean;
  sensitivity: number;
  dt: number;
}

export interface PlayerMovementPhysics {
  maxSpeed: number;
  groundAcceleration: number;
  groundFriction: number;
  turnAcceleration: number;
  airAcceleration: number;
  airFriction: number;
  stopThreshold: number;
  stepVelocity?: (ctx: PlayerVelocityStepContext, phys: PlayerMovementPhysics) => number;
}

export type EnemyAIState =
  | 'idle_pause'
  | 'patrol'
  | 'chase'
  | 'windup'
  | 'attack'
  | 'recover'
  | 'hurt'
  | 'dead';

export interface EnemyStateStepContext {
  kind: EnemyKind;
  state: EnemyAIState;
  dist: number;
  dx: number;
  dy: number;
  atPatrolEdge: boolean;
  hasGroundAhead: boolean;
  decisionTimer: number;
  stateTimer: number;
  attackCooldown: number;
  attackPattern: number;
  facing: 1 | -1;
  dt: number;
}

export interface EnemyStateStepResult {
  nextState?: EnemyAIState;
  nextDecisionTimer?: number;
  nextStateTimer?: number;
  nextFacing?: 1 | -1;
  nextAttackPattern?: number;
}

export interface EnemyBehaviorConfig {
  patrolDurationMin: number;
  patrolDurationMax: number;
  pauseDurationMin: number;
  pauseDurationMax: number;
  pauseChance: number;
  turnLookChance: number;
  groundAggroRange: number;
  flyingAggroRange: number;
  flyingAttackCooldown: number;
  attackCooldown: number;
  stepEnemyState?: (ctx: EnemyStateStepContext, cfg: EnemyBehaviorConfig) => EnemyStateStepResult | null;
}

export type BreakablePropKind = 'crate' | 'fragile_plank' | 'cursed_barrel';

export interface BreakableImpactContext {
  propId: string;
  kind: BreakablePropKind;
  hp: number;
  maxHp: number;
  impactSource: 'heavy_fall' | 'dive_slam' | 'dash_ram' | 'sword_heavy' | 'sword_light' | 'skill_burst' | 'step_load';
  impactSpeed: number;
  comboStep: number;
}

export interface BreakableImpactResult {
  damage: number;
  shouldBreak: boolean;
  bouncePlayer?: boolean;
  shakeIntensity?: number;
}

export interface BreakableBehaviorConfig {
  evaluateImpact: (ctx: BreakableImpactContext) => BreakableImpactResult;
}

export interface ComboStepContext {
  currentStep: number;
  comboHits: number;
  grounded: boolean;
  inShadowForm: boolean;
  bladeLevel: number;
  agilityLevel: number;
}

export interface ComboStepResult {
  nextStep: number; // 1..4
  duration: number;
  cancelAfter: number; // Remaining attackTimer threshold allowing immediate cancel into next combo step
  comboResetWindow: number;
  hitWindowStart: number;
  hitWindowEnd: number;
  reach: number;
  baseDamage: number;
  lungeVx: number;
  knockbackVx: number;
  heavy: boolean;
  finisherWave: boolean;
  arcColor: string;
}

export interface ComboCombatConfig {
  maxSteps: number;
  comboStreakTimeout: number;
  evaluateComboStep: (ctx: ComboStepContext) => ComboStepResult;
}

export type CutsceneVisualTheme =
  | 'awakening_shore'
  | 'mira_lighthouse'
  | 'ghost_galleon'
  | 'clocktower'
  | 'crimson_citadel'
  | 'void_throne'
  | 'eternal_seal'
  | 'boss_omen';

export interface CutsceneSceneDef {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr?: string;
  subtitleEn?: string;
  bossBadgeAr?: string;
  bossBadgeEn?: string;
  theme: CutsceneVisualTheme;
  lines: DialogueLine[];
}

