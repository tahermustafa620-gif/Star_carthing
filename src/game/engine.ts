import { soundEngine } from './audio';
import { ACHIEVEMENTS_CATALOG, ITEMS_CATALOG, LORE_ENTRIES, WEAPONS_CATALOG } from './i18n';
import { BreakablePropDef, LevelDef, LEVELS, MovingPlatformDef } from './levels';
import { BrokenShoreBackdrop } from './shoreBackdrop';
import { buildSpriteBank, SpriteBank } from './sprites';
import {
  AchievementDef,
  ActiveSkillId,
  BreakableBehaviorConfig,
  BreakableImpactContext,
  BreakablePropKind,
  ComboCombatConfig,
  ComboStepResult,
  CutsceneSceneDef,
  CutsceneVisualTheme,
  DevCheatsState,
  DevCommandAction,
  DialogueLine,
  DifficultyMode,
  EnemyAIState,
  EnemyBehaviorConfig,
  EnemyKind,
  GameScreenState,
  GameSettings,
  GraphicsQuality,
  HudSnapshot,
  ParticleSpawnInput,
  PlayerMovementPhysics,
  PlayerUpgrades,
  RookAnimState,
  SaveData,
  StageRankGrade,
  StageRankRecord,
  TouchInputState,
  WeaponDef,
  WeaponId,
} from './types';

const VIEW_W = 480;
const VIEW_H = 270;
const GRAVITY = 880;
const MOVE_SPEED = 128;
const CLIMB_SPEED = 86;
const JUMP_VEL = -305;
const DOUBLE_JUMP_VEL = -275;

const DEFAULT_MOVEMENT_PHYSICS: PlayerMovementPhysics = {
  maxSpeed: MOVE_SPEED,
  groundAcceleration: 1350,
  groundFriction: 2250,
  turnAcceleration: 2800,
  airAcceleration: 920,
  airFriction: 1150,
  stopThreshold: 5,
};

const DEFAULT_ENEMY_BEHAVIOR: EnemyBehaviorConfig = {
  patrolDurationMin: 1.15,
  patrolDurationMax: 2.35,
  pauseDurationMin: 0.45,
  pauseDurationMax: 1.15,
  pauseChance: 0.55,
  turnLookChance: 0.48,
  groundAggroRange: 158,
  flyingAggroRange: 185,
  flyingAttackCooldown: 1.8,
  attackCooldown: 0.72,
};

const DEFAULT_BREAKABLE_BEHAVIOR: BreakableBehaviorConfig = {
  evaluateImpact: (ctx) => ({
    damage: ctx.impactSource === 'dive_slam' || ctx.impactSource === 'dash_ram' ? ctx.hp : 10,
    shouldBreak: ctx.impactSource === 'dive_slam' || ctx.impactSource === 'dash_ram' || ctx.hp <= 10,
    bouncePlayer: ctx.impactSource === 'dive_slam',
    shakeIntensity: 2.4,
  }),
};

const DEFAULT_COMBO_COMBAT: ComboCombatConfig = {
  maxSteps: 4,
  comboStreakTimeout: 2.4,
  evaluateComboStep: (ctx) => {
    const nextStep = (ctx.currentStep % 4) + 1;
    const speedScale = ctx.inShadowForm ? 0.85 : Math.max(0.84, 1 - ctx.agilityLevel * 0.04);
    const baseStats: Record<number, Omit<ComboStepResult, 'nextStep'>> = {
      1: {
        duration: 0.16 * speedScale,
        cancelAfter: 0.085 * speedScale,
        comboResetWindow: 0.65,
        hitWindowStart: 0.15 * speedScale,
        hitWindowEnd: 0.02,
        reach: 31,
        baseDamage: 15 + ctx.bladeLevel * 5,
        lungeVx: 68,
        knockbackVx: 82,
        heavy: false,
        finisherWave: false,
        arcColor: '#FF6B8B',
      },
      2: {
        duration: 0.16 * speedScale,
        cancelAfter: 0.085 * speedScale,
        comboResetWindow: 0.65,
        hitWindowStart: 0.15 * speedScale,
        hitWindowEnd: 0.02,
        reach: 34,
        baseDamage: 20 + ctx.bladeLevel * 5,
        lungeVx: 86,
        knockbackVx: 96,
        heavy: false,
        finisherWave: false,
        arcColor: '#F7DC88',
      },
      3: {
        duration: 0.18 * speedScale,
        cancelAfter: 0.105 * speedScale,
        comboResetWindow: 0.72,
        hitWindowStart: 0.17 * speedScale,
        hitWindowEnd: 0.02,
        reach: 39,
        baseDamage: 26 + ctx.bladeLevel * 6,
        lungeVx: 108,
        knockbackVx: 122,
        heavy: true,
        finisherWave: false,
        arcColor: '#9A78F5',
      },
      4: {
        duration: 0.25 * speedScale,
        cancelAfter: 0.03,
        comboResetWindow: 0.55,
        hitWindowStart: 0.23 * speedScale,
        hitWindowEnd: 0.03,
        reach: 45,
        baseDamage: 38 + ctx.bladeLevel * 7,
        lungeVx: 145,
        knockbackVx: 175,
        heavy: true,
        finisherWave: true,
        arcColor: '#D8B4FE',
      },
    };
    return { nextStep, ...baseStats[nextStep] };
  },
};

interface BreakableRuntime extends BreakablePropDef {
  hp: number;
  maxHp: number;
  broken: boolean;
  shakeTimer: number;
  stepLoadTimer: number;
}

interface MovingPlatformRuntime extends MovingPlatformDef {
  dx: number;
  dy: number;
  t: number;
}

interface EnemyRuntime {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  patrolMinX: number;
  patrolMaxX: number;
  state: EnemyAIState;
  stateTimer: number;
  decisionTimer: number;
  attackCooldown: number;
  diveVx: number;
  diveVy: number;
  animTimer: number;
  hitFlash: number;
  phase: 1 | 2;
  attackPattern: number;
  baseY: number;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  fromPlayer: boolean;
  damage: number;
  color: string;
  life: number;
}

interface Particle extends ParticleSpawnInput {
  kind?: 'spark' | 'wisp' | 'shard' | 'smoke' | 'snow' | 'rain';
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

export interface WeatherStepContext {
  dt: number;
  elapsed: number;
  camX: number;
  camY: number;
  viewW: number;
  viewH: number;
  levelIndex: number;
  graphics: GraphicsQuality;
  spawnParticle: (p: ParticleSpawnInput) => void;
}

export interface WeaponImpactEvent {
  nx: number;
  ny: number;
  kind: 'enemy_hit' | 'enemy_heavy' | 'enemy_guard' | 'crate_hit' | 'crate_break';
  dir: 1 | -1;
  comboStep: number;
  crateKind?: 'crate' | 'cursed_barrel' | 'fragile_plank';
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onDialogueTrigger: (lines: DialogueLine[], onComplete?: () => void) => void;
  onCutsceneTrigger?: (scene: CutsceneSceneDef, onComplete?: () => void) => void;
  onStoryToast?: (lines: DialogueLine[]) => void;
  onWeatherStep?: (ctx: WeatherStepContext) => void;
  onScreenShake?: (x: number, y: number) => void;
  onWeaponImpact?: (event: WeaponImpactEvent) => void;
  onAchievementUnlock?: (achievement: AchievementDef) => void;
  onPauseRequest?: () => void;
  onScreenStateChange: (state: GameScreenState) => void;
  onSaveUpdate: (save: SaveData) => void;
}

export class PirateRebornEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sprites: SpriteBank;
  private backdrop: BrokenShoreBackdrop;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private paused = false;
  private dialogueOpen = false;
  private dialogueCallback: (() => void) | null = null;
  private cutsceneCamX: number | null = null;

  private settings: GameSettings;
  private saveData: SaveData;
  private movementPhysics: PlayerMovementPhysics;
  private enemyBehavior: EnemyBehaviorConfig;
  private breakableBehavior: BreakableBehaviorConfig;
  private comboCombat: ComboCombatConfig;
  private level: LevelDef = LEVELS[0];

  // Camera & Juice
  private camX = 0;
  private camY = 0;
  private shakeTimer = 0;
  private shakeDuration = 0.01;
  private shakeIntensity = 0;
  private hitstopTimer = 0;

  // Player (ROOK)
  private px = 64;
  private py = 220;
  private pw = 14;
  private ph = 26;
  private pvx = 0;
  private pvy = 0;
  private facing: 1 | -1 = 1;
  private grounded = false;
  private wasGrounded = false;
  private landingSquashTimer = 0;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private canDoubleJump = false;
  private climbing = false;
  private dropThroughTimer = 0;

  private hp = 100;
  private maxHp = 100;
  private invulnTimer = 0;
  private hitFlashTimer = 0;

  private animState: RookAnimState = 'idle';
  private animTimer = 0;
  private footstepTimer = 0;
  private auraEmitTimer = 0;

  // Combat & Dash
  private comboStep = 0; // 0, 1, 2, 3, 4
  private comboHits = 0;
  private comboDecayTimer = 0;
  private activeComboMeta: ComboStepResult | null = null;
  private attackTimer = 0;
  private comboResetTimer = 0;
  private attackHitIds = new Set<string>();
  private queuedAttack = false;
  private hollowFlameCooldown = 0;
  private hollowFlameMaxCooldown = 4.2;
  private hollowFlameActive = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private dashMaxCooldown = 0.65;
  private burstCooldown = 0;
  private burstMaxCooldown = 6.2;
  private burstActive = 0;
  private shadowFormCooldown = 0;
  private shadowFormMaxCooldown = 8.5;
  private shadowFormActive = 0;
  private shadowFormDuration = 3.2;
  private parryTimer = 0;
  private perfectParryTimer = 0;
  private parryCooldown = 0;
  private parryMaxCooldown = 0.85;
  private pogoBounceCooldown = 0;
  private divingSlam = false;
  private ridingPlatformIdx: number | null = null;
  private queuedSkillTrigger: ActiveSkillId | null = null;
  private stageTimeSec = 0;
  private stageDamageCount = 0;
  private stageMaxCombo = 0;
  private lastStageRank: StageRankRecord | null = null;
  private readonly bossRushRounds = [0, 1, 5, 8, 11, 13];
  private bossRushState: { active: boolean; round: number; totalRounds: number; elapsedSec: number } | null = null;
  private gamepadConnected = false;
  private prevGamepadButtons: boolean[] = [];
  private gpHeldLeft = false;
  private gpHeldRight = false;
  private gpHeldUp = false;
  private gpHeldDown = false;
  private gpHeldJump = false;
  private gpJustJump = false;
  private gpJustAttack = false;
  private gpJustDash = false;
  private gpJustSpecial = false;
  private gpJustBurst = false;
  private gpJustShadowForm = false;
  private gpJustParry = false;
  private gpJustPotion = false;
  private gpJustInteract = false;
  private devCheats: DevCheatsState = {
    godMode: false,
    oneHitKill: false,
    infiniteSkills: false,
    speedMultiplier: 1,
  };

  // World runtime state
  private enemies: EnemyRuntime[] = [];
  private breakables: BreakableRuntime[] = [];
  private movingPlatforms: MovingPlatformRuntime[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private afterimages: { x: number; y: number; facing: 1 | -1; frame: HTMLCanvasElement; life: number }[] = [];
  private slashArcs: { x: number; y: number; facing: 1 | -1; step: number; life: number; color?: string }[] = [];
  private shockwaves: { x: number; y: number; maxR: number; life: number; maxLife: number; color: string; secondary: string }[] = [];
  private soulOrbs: { x: number; y: number; vy: number; heal: number; life: number }[] = [];
  private collectedCoins = new Set<number>();
  private openedChests = new Set<string>();
  private activeCheckpointId = '';
  private spawnX = 64;
  private spawnY = 220;
  private triggeredEvents = new Set<string>();
  private bossLocked = false;
  private bossDefeated = false;

  private checkpointNoticeTimer = 0;
  private checkpointMessageAr = '';
  private checkpointMessageEn = '';

  // Input
  private heldKeys = new Set<string>();
  private justPressedKeys = new Set<string>();
  public touchInput: TouchInputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpHeld: false,
    jumpJustPressed: false,
    attackJustPressed: false,
    specialJustPressed: false,
    burstJustPressed: false,
    shadowFormJustPressed: false,
    interactJustPressed: false,
    dashJustPressed: false,
    parryJustPressed: false,
    potionJustPressed: false,
  };

  private hudSyncCounter = 0;

  constructor(
    canvas: HTMLCanvasElement,
    settings: GameSettings,
    saveData: SaveData,
    callbacks: EngineCallbacks,
    movementPhysics?: Partial<PlayerMovementPhysics>,
    enemyBehavior?: Partial<EnemyBehaviorConfig>,
    breakableBehavior?: BreakableBehaviorConfig,
    comboCombat?: ComboCombatConfig
  ) {
    this.canvas = canvas;
    this.canvas.width = VIEW_W;
    this.canvas.height = VIEW_H;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = buildSpriteBank();
    this.backdrop = new BrokenShoreBackdrop(VIEW_W, VIEW_H);
    this.settings = settings;
    this.saveData = { ...saveData };
    this.callbacks = callbacks;
    this.movementPhysics = { ...DEFAULT_MOVEMENT_PHYSICS, ...movementPhysics };
    this.enemyBehavior = { ...DEFAULT_ENEMY_BEHAVIOR, ...enemyBehavior };
    this.breakableBehavior = breakableBehavior ?? DEFAULT_BREAKABLE_BEHAVIOR;
    this.comboCombat = comboCombat ?? DEFAULT_COMBO_COMBAT;
    this.syncUpgradeStats(false);

    this.bindInput();
  }

  private getActiveWeapon(): WeaponDef {
    const id = this.saveData.equippedWeapon ?? 'rook_cutlass';
    return WEAPONS_CATALOG.find((w) => w.id === id) ?? WEAPONS_CATALOG[0];
  }

  private getDifficultyMultipliers(): { enemyHp: number; enemyDmg: number; coinMult: number } {
    const diff: DifficultyMode = this.settings.difficulty ?? 'normal';
    const ng = Math.max(0, this.saveData.ngPlusLevel ?? 0);
    const base =
      diff === 'nightmare'
        ? { enemyHp: 1.65, enemyDmg: 1.75, coinMult: 1.6 }
        : diff === 'hard'
        ? { enemyHp: 1.32, enemyDmg: 1.35, coinMult: 1.25 }
        : { enemyHp: 1, enemyDmg: 1, coinMult: 1 };
    return {
      enemyHp: base.enemyHp + ng * 0.35,
      enemyDmg: base.enemyDmg + ng * 0.3,
      coinMult: base.coinMult + ng * 0.35,
    };
  }

  private unlockAchievement(id: string) {
    const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
    if (!def) return;
    const list = this.saveData.unlockedAchievements ?? [];
    if (list.includes(id)) return;
    this.saveData = {
      ...this.saveData,
      unlockedAchievements: [...list, id],
      coins: this.saveData.coins + def.rewardCoins,
    };
    this.callbacks.onSaveUpdate({ ...this.saveData });
    soundEngine.playCheckpoint();
    this.callbacks.onAchievementUnlock?.(def);
    this.pushHud();
  }

  private getUpgrades(): PlayerUpgrades {
    return {
      bladeLevel: this.saveData.upgrades?.bladeLevel ?? 0,
      vitalityLevel: this.saveData.upgrades?.vitalityLevel ?? 0,
      flameLevel: this.saveData.upgrades?.flameLevel ?? 0,
      agilityLevel: this.saveData.upgrades?.agilityLevel ?? 0,
    };
  }

  private isBossKind(kind: EnemyKind): boolean {
    return (
      kind === 'drowned_captain' ||
      kind === 'shore_warden' ||
      kind === 'clock_warden' ||
      kind === 'admiral_veyr' ||
      kind === 'void_warden' ||
      kind === 'tide_heart'
    );
  }

  private syncUpgradeStats(healDelta: boolean) {
    const u = this.getUpgrades();
    const prevMaxHp = this.maxHp;
    this.maxHp = 100 + u.vitalityLevel * 20;
    if (healDelta && this.maxHp > prevMaxHp) {
      this.hp = Math.min(this.maxHp, this.hp + (this.maxHp - prevMaxHp));
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
    }
    this.hollowFlameMaxCooldown = Math.max(2.2, 4.2 - u.flameLevel * 0.55);
    this.hollowFlameCooldown = Math.min(this.hollowFlameCooldown, this.hollowFlameMaxCooldown);
    this.dashMaxCooldown = Math.max(0.32, 0.65 - u.agilityLevel * 0.09);
    this.dashCooldown = Math.min(this.dashCooldown, this.dashMaxCooldown);
    this.burstMaxCooldown = Math.max(3.6, 6.2 - u.flameLevel * 0.5 - u.bladeLevel * 0.25);
    this.burstCooldown = Math.min(this.burstCooldown, this.burstMaxCooldown);
    this.shadowFormMaxCooldown = Math.max(5.5, 8.5 - u.agilityLevel * 0.6 - u.flameLevel * 0.35);
    this.shadowFormCooldown = Math.min(this.shadowFormCooldown, this.shadowFormMaxCooldown);
    this.shadowFormDuration = 3.2 + u.flameLevel * 0.4;
  }

  public triggerActiveSkill(skill: ActiveSkillId) {
    if (this.paused || this.dialogueOpen || this.animState === 'death') return;
    this.queuedSkillTrigger = skill;
  }

  public triggerParry() {
    if (this.paused || this.dialogueOpen || this.animState === 'death') return;
    this.touchInput.parryJustPressed = true;
  }

  public useQuickPotion(): boolean {
    if (this.paused || this.dialogueOpen || this.animState === 'death') return false;
    const count = this.saveData.potions ?? 0;
    if (count <= 0 || this.hp >= this.maxHp) return false;
    const healAmt = Math.round(this.maxHp * 0.45);
    this.hp = Math.min(this.maxHp, this.hp + healAmt);
    this.saveData = {
      ...this.saveData,
      potions: count - 1,
    };
    this.callbacks.onSaveUpdate({ ...this.saveData });
    soundEngine.playHeal();
    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;
    this.spawnGoldSparks(cx, cy, 10);
    this.shockwaves.push({
      x: cx,
      y: cy,
      maxR: 32,
      life: 0.22,
      maxLife: 0.22,
      color: '#A3F0E7',
      secondary: '#F7DC88',
    });
    this.floatingTexts.push({
      x: cx,
      y: this.py - 6,
      vy: -26,
      text: `+${healAmt} HP`,
      color: '#A3F0E7',
      life: 0.72,
    });
    this.pushHud();
    return true;
  }

  public equipWeapon(weaponId: WeaponId) {
    const unlocked = this.saveData.unlockedWeapons ?? ['rook_cutlass'];
    if (!unlocked.includes(weaponId)) return;
    this.saveData = {
      ...this.saveData,
      equippedWeapon: weaponId,
    };
    this.callbacks.onSaveUpdate({ ...this.saveData });
    soundEngine.playUiClick();
    this.pushHud();
  }

  public startBossRush(round = 0) {
    const safeRound = Math.max(0, Math.min(this.bossRushRounds.length - 1, round));
    const prevElapsed = round > 0 && this.bossRushState ? this.bossRushState.elapsedSec : 0;
    this.bossRushState = {
      active: true,
      round: safeRound,
      totalRounds: this.bossRushRounds.length,
      elapsedSec: prevElapsed,
    };
    const levelIdx = this.bossRushRounds[safeRound];
    this.startLevel(levelIdx, false, true);
    this.warpPlayerToBossArena();
    this.checkpointNoticeTimer = 3.2;
    this.checkpointMessageAr = `تحدي الزعماء · الجولة ${safeRound + 1} من ${this.bossRushRounds.length}`;
    this.checkpointMessageEn = `Boss Rush · Round ${safeRound + 1} / ${this.bossRushRounds.length}`;
    this.pushHud();
  }

  private warpPlayerToBossArena() {
    if (!this.level.bossArena) return;
    const tx = this.level.bossArena.triggerX + 14;
    const ground = this.level.platforms.find(
      (p) => p.kind !== 'oneway' && tx >= p.x && tx <= p.x + p.w
    );
    this.px = tx;
    this.py = (ground ? ground.y : 256) - this.ph - 2;
    this.spawnX = this.level.bossArena.leftWallX + 36;
    this.spawnY = this.py;
    this.pvx = 0;
    this.pvy = 0;
    this.camX = Math.max(0, Math.min(this.level.width - VIEW_W, this.px - VIEW_W * 0.35));
  }

  public setDevCheats(cheats: DevCheatsState) {
    this.devCheats = { ...cheats };
    if (this.devCheats.infiniteSkills) {
      this.dashCooldown = 0;
      this.hollowFlameCooldown = 0;
      this.burstCooldown = 0;
      this.shadowFormCooldown = 0;
      this.parryCooldown = 0;
    }
    this.pushHud();
  }

  public runDevAction(action: DevCommandAction) {
    if (action.type === 'add_coins') {
      this.saveData.coins += action.amount;
      soundEngine.playCoin();
      this.spawnGoldSparks(this.px + this.pw / 2, this.py + this.ph / 2, 12);
      this.callbacks.onSaveUpdate({ ...this.saveData });
      this.pushHud();
      return;
    }

    if (action.type === 'heal_full') {
      this.hp = this.maxHp;
      this.invulnTimer = 0.6;
      soundEngine.playCheckpoint();
      this.spawnCrimsonSparks(this.px + this.pw / 2, this.py + this.ph / 2, 12);
      this.pushHud();
      return;
    }

    if (action.type === 'max_upgrades') {
      const nextSave: SaveData = {
        ...this.saveData,
        upgrades: {
          bladeLevel: 3,
          vitalityLevel: 3,
          flameLevel: 3,
          agilityLevel: 3,
        },
      };
      this.callbacks.onSaveUpdate(nextSave);
      this.applyUpgrades(nextSave);
      return;
    }

    if (action.type === 'unlock_double_jump') {
      const nextInv = this.saveData.inventory.includes('tide_crest')
        ? this.saveData.inventory
        : [...this.saveData.inventory, 'tide_crest'];
      const nextSave: SaveData = {
        ...this.saveData,
        doubleJumpUnlocked: true,
        inventory: nextInv,
      };
      this.canDoubleJump = true;
      this.callbacks.onSaveUpdate(nextSave);
      this.applyUpgrades(nextSave);
      return;
    }

    if (action.type === 'warp_level') {
      const targetIdx = Math.max(0, Math.min(LEVELS.length - 1, action.levelIndex));
      this.startLevel(targetIdx, false);
      if (this.dialogueOpen) {
        this.notifyDialogueClosed();
      }
      if (action.toBoss && this.level.bossArena) {
        const tx = this.level.bossArena.triggerX + 14;
        const ground = this.level.platforms.find(
          (p) => p.kind !== 'oneway' && tx >= p.x && tx <= p.x + p.w
        );
        this.px = tx;
        this.py = (ground ? ground.y : 256) - this.ph - 2;
        this.spawnX = this.level.bossArena.leftWallX + 36;
        this.spawnY = this.py;
        this.pvx = 0;
        this.pvy = 0;
        this.camX = Math.max(0, Math.min(this.level.width - VIEW_W, this.px - VIEW_W * 0.35));
      }
      this.pushHud();
      return;
    }

    if (action.type === 'kill_boss') {
      const boss = this.enemies.find((e) => this.isBossKind(e.kind) && e.state !== 'dead');
      if (boss) {
        this.hitEnemy(boss, boss.hp + 9999, this.facing * 120, true, true);
      } else if (this.level.bossArena) {
        const tx = this.level.bossArena.triggerX + 14;
        const ground = this.level.platforms.find(
          (p) => p.kind !== 'oneway' && tx >= p.x && tx <= p.x + p.w
        );
        this.px = tx;
        this.py = (ground ? ground.y : 256) - this.ph - 2;
        this.camX = Math.max(0, Math.min(this.level.width - VIEW_W, this.px - VIEW_W * 0.35));
        this.pushHud();
      }
      return;
    }

    if (action.type === 'trigger_shadow_form') {
      if (this.animState !== 'death') {
        this.castShadowForm();
      }
    }
  }

  public applyUpgrades(nextSave: SaveData) {
    this.saveData = {
      ...nextSave,
      upgrades: {
        bladeLevel: nextSave.upgrades?.bladeLevel ?? 0,
        vitalityLevel: nextSave.upgrades?.vitalityLevel ?? 0,
        flameLevel: nextSave.upgrades?.flameLevel ?? 0,
        agilityLevel: nextSave.upgrades?.agilityLevel ?? 0,
      },
    };
    if ((nextSave.unlockedWeapons?.length ?? 1) >= 2) {
      this.unlockAchievement('weapon_collector');
    }
    this.syncUpgradeStats(true);
    soundEngine.playCheckpoint();
    this.spawnGoldSparks(this.px + this.pw / 2, this.py + this.ph / 2, 10);
    this.spawnPurpleBurst(this.px + this.pw / 2, this.py + this.ph / 2, 10);
    this.pushHud();
  }

  public spawnExternalParticle = (p: ParticleSpawnInput) => {
    if (this.particles.length >= 280) return;
    this.particles.push(p);
  };

  public updateSettings(settings: GameSettings) {
    this.settings = settings;
    soundEngine.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted);
  }

  public setPaused(p: boolean) {
    this.paused = p;
    if (!p) {
      this.lastTime = performance.now();
    }
  }

  public notifyDialogueClosed() {
    this.dialogueOpen = false;
    this.cutsceneCamX = null;
    this.heldKeys.clear();
    this.justPressedKeys.clear();
    this.touchInput.left = false;
    this.touchInput.right = false;
    this.touchInput.up = false;
    this.touchInput.down = false;
    this.touchInput.jumpHeld = false;
    this.clearEdgeInputs();
    this.lastTime = performance.now();
    const cb = this.dialogueCallback;
    this.dialogueCallback = null;
    if (cb) cb();
  }

  public startLevel(levelIndex: number, fromCheckpoint = false, skipIntro = false) {
    const def = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, levelIndex))];
    this.level = def;
    if (!skipIntro && this.bossRushState?.active && !this.bossRushRounds.includes(levelIndex)) {
      this.bossRushState = null;
    }
    // Stages 3-14 assume Rook already recovered the Tide Crest (Double Jump)
    if (def.index >= 2 && !this.saveData.doubleJumpUnlocked) {
      const inv = this.saveData.inventory.includes('tide_crest')
        ? this.saveData.inventory
        : [...this.saveData.inventory, 'tide_crest'];
      this.saveData = {
        ...this.saveData,
        doubleJumpUnlocked: true,
        inventory: inv,
      };
      this.callbacks.onSaveUpdate({ ...this.saveData });
    }
    this.syncUpgradeStats(false);
    this.enemies = def.enemies.map((e) => this.spawnEnemy(e.id, e.kind, e.x, e.y, e.patrolMinX, e.patrolMaxX));
    this.breakables = (def.breakables ?? []).map((b) => {
      const baseHp = b.hp ?? (b.kind === 'fragile_plank' ? 16 : 22);
      return {
        ...b,
        hp: baseHp,
        maxHp: baseHp,
        broken: false,
        shakeTimer: 0,
        stepLoadTimer: 0,
      };
    });
    this.movingPlatforms = (def.movingPlatforms ?? []).map((mp) => ({
      ...mp,
      dx: 0,
      dy: 0,
      t: mp.phase ?? 0,
    }));
    this.projectiles = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.collectedCoins.clear();
    this.openedChests.clear();
    this.triggeredEvents.clear();
    this.bossLocked = false;
    this.bossDefeated = false;
    this.stageTimeSec = 0;
    this.stageDamageCount = 0;
    this.stageMaxCombo = 0;
    this.lastStageRank = null;
    this.parryTimer = 0;
    this.perfectParryTimer = 0;
    this.parryCooldown = 0;

    if (fromCheckpoint && this.saveData.lastCheckpoint?.levelIndex === def.index) {
      this.spawnX = this.saveData.lastCheckpoint.x;
      this.spawnY = this.saveData.lastCheckpoint.y;
    } else {
      this.spawnX = def.spawnX;
      this.spawnY = def.spawnY;
    }

    this.respawnAtCheckpoint(true);
    this.camX = Math.max(0, Math.min(this.level.width - VIEW_W, this.px - VIEW_W * 0.4));
    this.camY = 0;

    soundEngine.setMusicMood('explore', this.level.theme, null);
    this.pushHud();

    if (!skipIntro && !fromCheckpoint && def.introDialogue.length > 0) {
      const introScene = this.getIntroCutscene(def);
      if (introScene) {
        this.triggerCutscene(introScene);
      } else {
        this.triggerDialogue(def.introDialogue);
      }
    }
  }

  public respawnAtCheckpoint(fullRestore = true) {
    this.px = this.spawnX;
    this.py = this.spawnY;
    this.pvx = 0;
    this.pvy = 0;
    this.facing = 1;
    this.climbing = false;
    this.divingSlam = false;
    this.ridingPlatformIdx = null;
    this.hp = fullRestore ? this.maxHp : Math.max(60, this.maxHp);
    this.invulnTimer = 0.8;
    this.hitFlashTimer = 0;
    this.animState = 'idle';
    this.attackTimer = 0;
    this.comboStep = 0;
    this.comboHits = 0;
    this.comboDecayTimer = 0;
    this.activeComboMeta = null;
    this.cutsceneCamX = null;
    this.dashCooldown = 0;
    this.hollowFlameCooldown = 0;
    this.hollowFlameActive = 0;
    this.burstCooldown = 0;
    this.burstActive = 0;
    this.shadowFormCooldown = 0;
    this.shadowFormActive = 0;
    this.pogoBounceCooldown = 0;
    this.queuedSkillTrigger = null;
    this.shockwaves = [];
    this.projectiles = [];

    // Restore fragile planks so player can cross bridges cleanly after respawn
    for (const brk of this.breakables) {
      if (brk.kind === 'fragile_plank') {
        brk.broken = false;
        brk.hp = brk.maxHp;
        brk.shakeTimer = 0;
        brk.stepLoadTimer = 0;
      }
    }

    // Reset boss if player died during boss fight
    if (this.level.bossArena && !this.bossDefeated) {
      this.bossLocked = false;
      this.enemies = this.enemies.filter((e) => !this.isBossKind(e.kind));
      soundEngine.setMusicMood('explore', this.level.theme, null);
    }
    this.pushHud();
  }

  private spawnEnemy(
    id: string,
    kind: EnemyKind,
    x: number,
    y: number,
    patrolMinX: number,
    patrolMaxX: number,
    hpOverride?: number
  ): EnemyRuntime {
    const specs: Record<EnemyKind, { w: number; h: number; hp: number }> = {
      forgotten_pirate: { w: 16, h: 28, hp: 56 },
      hollow_creature: { w: 20, h: 20, hp: 44 },
      cursed_guardian: { w: 22, h: 34, hp: 105 },
      flying_shadow: { w: 18, h: 16, hp: 38 },
      abyssal_marksman: { w: 18, h: 28, hp: 56 },
      plague_berserker: { w: 18, h: 28, hp: 66 },
      iron_juggernaut: { w: 24, h: 36, hp: 130 },
      void_acolyte: { w: 20, h: 24, hp: 54 },
      shore_warden: { w: 38, h: 56, hp: 285 },
      drowned_captain: { w: 40, h: 58, hp: 410 },
      clock_warden: { w: 40, h: 60, hp: 540 },
      admiral_veyr: { w: 38, h: 58, hp: 720 },
      void_warden: { w: 40, h: 60, hp: 860 },
      tide_heart: { w: 44, h: 62, hp: 1080 },
    };
    const s = specs[kind];
    const diff = this.getDifficultyMultipliers();
    const finalHp = Math.max(12, Math.round((hpOverride ?? s.hp) * diff.enemyHp));
    const eb = this.enemyBehavior;
    return {
      id,
      kind,
      x,
      y,
      w: s.w,
      h: s.h,
      vx: 0,
      vy: 0,
      facing: -1,
      hp: finalHp,
      maxHp: finalHp,
      patrolMinX,
      patrolMaxX,
      state: 'patrol',
      stateTimer: 0,
      decisionTimer:
        eb.patrolDurationMin + Math.random() * (eb.patrolDurationMax - eb.patrolDurationMin),
      attackCooldown: Math.random() * 0.6,
      diveVx: 0,
      diveVy: 0,
      animTimer: Math.random() * 2,
      hitFlash: 0,
      phase: 1,
      attackPattern: 0,
      baseY: y,
    };
  }

  public startLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      if (!this.paused) {
        this.update(dt);
      }
      this.render();
      this.clearEdgeInputs();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.unbindInput();
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)
    ) {
      e.preventDefault();
    }
    if (!this.heldKeys.has(code)) {
      this.justPressedKeys.add(code);
    }
    this.heldKeys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
  };

  private handleBlur = () => {
    this.heldKeys.clear();
    this.touchInput.left = false;
    this.touchInput.right = false;
    this.touchInput.up = false;
    this.touchInput.down = false;
    this.touchInput.jumpHeld = false;
  };

  private bindInput() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  private unbindInput() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }

  private clearEdgeInputs() {
    this.justPressedKeys.clear();
    this.touchInput.jumpJustPressed = false;
    this.touchInput.attackJustPressed = false;
    this.touchInput.specialJustPressed = false;
    this.touchInput.burstJustPressed = false;
    this.touchInput.shadowFormJustPressed = false;
    this.touchInput.interactJustPressed = false;
    this.touchInput.dashJustPressed = false;
    this.touchInput.parryJustPressed = false;
    this.touchInput.potionJustPressed = false;
    this.gpJustJump = false;
    this.gpJustAttack = false;
    this.gpJustDash = false;
    this.gpJustSpecial = false;
    this.gpJustBurst = false;
    this.gpJustShadowForm = false;
    this.gpJustParry = false;
    this.gpJustPotion = false;
    this.gpJustInteract = false;
  }

  private isHeld(...codes: string[]) {
    return codes.some((c) => this.heldKeys.has(c));
  }

  private isJustPressed(...codes: string[]) {
    return codes.some((c) => this.justPressedKeys.has(c));
  }

  private triggerDialogue(lines: DialogueLine[], onComplete?: () => void) {
    if (!lines || lines.length === 0) return;
    this.dialogueOpen = true;
    this.dialogueCallback = onComplete || null;
    this.heldKeys.clear();
    this.justPressedKeys.clear();
    this.touchInput.left = false;
    this.touchInput.right = false;
    this.touchInput.up = false;
    this.touchInput.down = false;
    this.touchInput.jumpHeld = false;
    this.clearEdgeInputs();
    this.callbacks.onDialogueTrigger(lines, () => this.notifyDialogueClosed());
  }

  private triggerCutscene(
    scene: CutsceneSceneDef,
    onComplete?: () => void,
    focusX?: number
  ) {
    if (!scene.lines || scene.lines.length === 0) {
      if (onComplete) onComplete();
      return;
    }
    if (this.callbacks.onCutsceneTrigger) {
      this.dialogueOpen = true;
      this.dialogueCallback = onComplete || null;
      if (focusX !== undefined) {
        this.cutsceneCamX = Math.max(0, Math.min(this.level.width - VIEW_W, focusX - VIEW_W * 0.5));
      }
      this.heldKeys.clear();
      this.justPressedKeys.clear();
      this.touchInput.left = false;
      this.touchInput.right = false;
      this.touchInput.up = false;
      this.touchInput.down = false;
      this.touchInput.jumpHeld = false;
      this.clearEdgeInputs();
      this.callbacks.onCutsceneTrigger(scene, () => this.notifyDialogueClosed());
    } else {
      this.triggerDialogue(scene.lines, onComplete);
    }
  }

  private getIntroCutscene(def: LevelDef): CutsceneSceneDef | null {
    if (def.index === 0) {
      return {
        id: 'cs_s1_awakening',
        titleAr: 'الفصل الأول · صحوة على الشاطئ المحطّم',
        titleEn: 'Chapter I · Awakening on the Broken Shore',
        subtitleAr: 'البداية — من هو الوريث الأخير؟',
        subtitleEn: 'Prologue — Who is the Last Heir?',
        theme: 'awakening_shore',
        lines: def.introDialogue,
      };
    }
    if (def.index === 6) {
      return {
        id: 'cs_s7_prison_intro',
        titleAr: 'الفصل الثالث · السجن الملكي الغارق',
        titleEn: 'Chapter III · Sunken Royal Prison',
        subtitleAr: 'صدى الحرس المخلصين لليلة الخيانة',
        subtitleEn: 'Echoes of the Loyal Guard',
        theme: 'crimson_citadel',
        lines: def.introDialogue,
      };
    }
    if (def.index === 8) {
      return {
        id: 'cs_s9_citadel_intro',
        titleAr: 'قلعة الأميرال فير',
        titleEn: 'Admiral Veyr’s Citadel',
        subtitleAr: 'مواجهة الخائن الذي أغرق أسترافال',
        subtitleEn: 'Face the Traitor Who Drowned Astraval',
        theme: 'crimson_citadel',
        lines: def.introDialogue,
      };
    }
    if (def.index === 13) {
      return {
        id: 'cs_s14_finale_intro',
        titleAr: 'الفصل الخامس · أمام الختم الأبدي',
        titleEn: 'Chapter V · Before the Eternal Seal',
        subtitleAr: 'المواجهة الأخيرة لإنقاذ أسترافال',
        subtitleEn: 'The Final Reckoning for Astraval',
        theme: 'boss_omen',
        lines: def.introDialogue,
      };
    }
    return null;
  }

  private getVictoryCutscene(def: LevelDef): CutsceneSceneDef | null {
    if (def.index === 0) {
      return {
        id: 'cs_s1_mira',
        titleAr: 'منارة أسترافال · لقاء ميرا',
        titleEn: 'Astraval Lighthouse · Reunion with Mira',
        subtitleAr: 'سرّ السفينة الشبحية والخاتم الضائع',
        subtitleEn: 'Secret of the Ghost Ship & Lost Signet',
        theme: 'mira_lighthouse',
        lines: def.victoryDialogue,
      };
    }
    if (def.index === 1) {
      return {
        id: 'cs_s2_ring',
        titleAr: 'خاتم أسترافال الملكي',
        titleEn: 'Royal Signet of Astraval',
        subtitleAr: 'انكشاف هوية الوريث الحقيقي',
        subtitleEn: 'The True Heir Revealed',
        theme: 'ghost_galleon',
        lines: def.victoryDialogue,
      };
    }
    if (def.index === 5) {
      return {
        id: 'cs_s6_clocktower',
        titleAr: 'الفصل الثاني · نبض برج الساعة',
        titleEn: 'Chapter II · Pulse of the Clocktower',
        subtitleAr: 'انكسر صمت المملكة الصامتة',
        subtitleEn: 'The Silent Kingdom Awakens',
        theme: 'clocktower',
        lines: def.victoryDialogue,
      };
    }
    if (def.index === 8) {
      return {
        id: 'cs_s9_veyr_end',
        titleAr: 'سقوط الأميرال الخائن',
        titleEn: 'Fall of the Traitor Admiral',
        subtitleAr: 'انكشاف خيانة فير لعرش أسترافال',
        subtitleEn: 'Veyr’s Betrayal Laid Bare',
        theme: 'crimson_citadel',
        lines: def.victoryDialogue,
      };
    }
    if (def.index === 11) {
      return {
        id: 'cs_s12_throne',
        titleAr: 'الفصل الرابع · صدى العرش المفقود',
        titleEn: 'Chapter IV · Echo of the Lost Throne',
        subtitleAr: 'انفتاح بوابة المدّ الأخير',
        subtitleEn: 'Gateway to the Final Tide',
        theme: 'void_throne',
        lines: def.victoryDialogue,
      };
    }
    if (def.index === 13) {
      return {
        id: 'cs_s14_ending',
        titleAr: 'النهاية الخالدة · الوريث الأخير',
        titleEn: 'Grand Finale · The Last Heir',
        subtitleAr: 'فجرٌ جديد فوق بحار أسترافال الهادئة',
        subtitleEn: 'A New Dawn Over Calm Seas',
        theme: 'eternal_seal',
        lines: def.victoryDialogue,
      };
    }
    return null;
  }

  private getBossCutsceneTheme(kind: EnemyKind): CutsceneVisualTheme {
    if (kind === 'clock_warden') return 'clocktower';
    if (kind === 'admiral_veyr') return 'crimson_citadel';
    if (kind === 'void_warden') return 'void_throne';
    return 'boss_omen';
  }

  private pollGamepad() {
    try {
      const pads = navigator.getGamepads?.();
      if (!pads) {
        this.gamepadConnected = false;
        return;
      }
      const pad = Array.from(pads).find((p) => p && p.connected);
      if (!pad) {
        this.gamepadConnected = false;
        this.gpHeldLeft = false;
        this.gpHeldRight = false;
        this.gpHeldUp = false;
        this.gpHeldDown = false;
        this.gpHeldJump = false;
        return;
      }
      this.gamepadConnected = true;
      const btn = (i: number) => Boolean(pad.buttons[i]?.pressed || (pad.buttons[i]?.value ?? 0) > 0.5);
      const just = (i: number) => btn(i) && !this.prevGamepadButtons[i];

      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      this.gpHeldLeft = btn(14) || axX < -0.35;
      this.gpHeldRight = btn(15) || axX > 0.35;
      this.gpHeldUp = btn(12) || axY < -0.45;
      this.gpHeldDown = btn(13) || axY > 0.45;
      this.gpHeldJump = btn(0);

      this.gpJustJump = just(0);
      this.gpJustDash = just(1);
      this.gpJustAttack = just(2);
      this.gpJustSpecial = just(3);
      this.gpJustParry = just(4);
      this.gpJustBurst = just(5);
      this.gpJustShadowForm = just(6);
      this.gpJustPotion = just(7);
      this.gpJustInteract = just(8) || just(12);
      if (just(9)) {
        this.callbacks.onPauseRequest?.();
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed || (b?.value ?? 0) > 0.5));
    } catch {
      this.gamepadConnected = false;
    }
  }

  private update(dt: number) {
    this.elapsed += dt;
    this.pollGamepad();
    const prevCamX = this.camX;
    if (this.checkpointNoticeTimer > 0) {
      this.checkpointNoticeTimer = Math.max(0, this.checkpointNoticeTimer - dt);
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.updateParticles(dt * 0.25);
      this.backdrop.update(dt * 0.25, 0, this.settings.graphics);
      return;
    }

    if (this.dialogueOpen) {
      this.updateCamera(dt);
      this.updateParticles(dt * 0.4);
      this.backdrop.update(dt * 0.4, 0, this.settings.graphics);
      return;
    }

    if (this.animState === 'death') {
      this.animTimer += dt;
      this.updateParticles(dt);
      this.backdrop.update(dt, 0, this.settings.graphics);
      if (this.animTimer > 1.15) {
        this.callbacks.onScreenStateChange('GAME_OVER');
      }
      return;
    }

    if (!this.bossDefeated) {
      this.stageTimeSec += dt;
    }
    if (this.bossRushState?.active && !this.bossDefeated) {
      this.bossRushState.elapsedSec += dt;
    }

    this.updateMovingPlatforms(dt);
    this.updateBreakables(dt);
    this.updatePlayer(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateCollectiblesAndTriggers(dt);
    this.callbacks.onWeatherStep?.({
      dt,
      elapsed: this.elapsed,
      camX: this.camX,
      camY: this.camY,
      viewW: VIEW_W,
      viewH: VIEW_H,
      levelIndex: this.level.index,
      graphics: this.settings.graphics,
      spawnParticle: this.spawnExternalParticle,
    });
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
    this.updateCamera(dt);
    this.backdrop.update(dt, (this.camX - prevCamX) / Math.max(dt, 0.001), this.settings.graphics);

    this.hudSyncCounter += dt;
    if (this.hudSyncCounter >= 0.06) {
      this.hudSyncCounter = 0;
      this.pushHud();
    }
  }

  private updatePlayer(dt: number) {
    this.animTimer += dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;
    if (this.hollowFlameCooldown > 0) this.hollowFlameCooldown = Math.max(0, this.hollowFlameCooldown - dt);
    if (this.hollowFlameActive > 0) this.hollowFlameActive = Math.max(0, this.hollowFlameActive - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.burstCooldown > 0) this.burstCooldown = Math.max(0, this.burstCooldown - dt);
    if (this.burstActive > 0) this.burstActive = Math.max(0, this.burstActive - dt);
    if (this.shadowFormCooldown > 0) this.shadowFormCooldown = Math.max(0, this.shadowFormCooldown - dt);
    if (this.shadowFormActive > 0) this.shadowFormActive = Math.max(0, this.shadowFormActive - dt);
    if (this.parryTimer > 0) this.parryTimer = Math.max(0, this.parryTimer - dt);
    if (this.perfectParryTimer > 0) this.perfectParryTimer = Math.max(0, this.perfectParryTimer - dt);
    if (this.parryCooldown > 0) this.parryCooldown = Math.max(0, this.parryCooldown - dt);
    if (this.pogoBounceCooldown > 0) this.pogoBounceCooldown = Math.max(0, this.pogoBounceCooldown - dt);
    if (this.devCheats.infiniteSkills) {
      this.dashCooldown = 0;
      this.hollowFlameCooldown = 0;
      this.burstCooldown = 0;
      this.shadowFormCooldown = 0;
      this.parryCooldown = 0;
    }
    if (this.dropThroughTimer > 0) this.dropThroughTimer -= dt;
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.comboStep = 0;
        this.activeComboMeta = null;
      }
    }
    if (this.comboDecayTimer > 0) {
      this.comboDecayTimer -= dt;
      if (this.comboDecayTimer <= 0) {
        this.comboHits = 0;
      }
    }

    const leftHeld = this.isHeld('KeyA', 'ArrowLeft') || this.touchInput.left || this.gpHeldLeft;
    const rightHeld = this.isHeld('KeyD', 'ArrowRight') || this.touchInput.right || this.gpHeldRight;
    const upHeld = this.isHeld('KeyW', 'ArrowUp') || this.touchInput.up || this.gpHeldUp;
    const downHeld = this.isHeld('KeyS', 'ArrowDown') || this.touchInput.down || this.gpHeldDown;

    const jumpJust =
      this.isJustPressed('Space', 'KeyK') ||
      (this.isJustPressed('KeyW', 'ArrowUp') && !this.isNearLadder()) ||
      this.touchInput.jumpJustPressed ||
      this.gpJustJump;
    const jumpHeld =
      this.isHeld('Space') ||
      (this.isHeld('KeyW', 'ArrowUp') && !this.isNearLadder()) ||
      this.touchInput.jumpHeld ||
      this.gpHeldJump;

    const attackJust = this.isJustPressed('KeyJ', 'KeyZ', 'Enter') || this.touchInput.attackJustPressed || this.gpJustAttack;
    const specialJust =
      this.isJustPressed('KeyL', 'KeyX', 'KeyQ', 'Digit2') ||
      this.touchInput.specialJustPressed ||
      this.gpJustSpecial ||
      this.queuedSkillTrigger === 'flame';
    const burstJust =
      this.isJustPressed('KeyR', 'KeyV', 'Digit3') ||
      this.touchInput.burstJustPressed ||
      this.gpJustBurst ||
      this.queuedSkillTrigger === 'burst';
    const shadowFormJust =
      this.isJustPressed('KeyT', 'Digit4') ||
      this.touchInput.shadowFormJustPressed ||
      this.gpJustShadowForm ||
      this.queuedSkillTrigger === 'shadowForm';
    const interactJust = this.isJustPressed('KeyE', 'KeyF') || this.touchInput.interactJustPressed || this.gpJustInteract;
    const dashJust =
      this.isJustPressed('ShiftLeft', 'ShiftRight', 'KeyC', 'Digit1') ||
      this.touchInput.dashJustPressed ||
      this.gpJustDash ||
      this.queuedSkillTrigger === 'dash';
    const parryJust =
      this.isJustPressed('KeyG', 'KeyB') ||
      this.touchInput.parryJustPressed ||
      this.gpJustParry;
    const potionJust =
      this.isJustPressed('KeyH', 'Digit5') ||
      this.touchInput.potionJustPressed ||
      this.gpJustPotion;
    this.queuedSkillTrigger = null;

    if (parryJust && (this.parryCooldown <= 0 || this.devCheats.infiniteSkills) && this.parryTimer <= 0) {
      this.parryTimer = 0.42;
      this.perfectParryTimer = 0.22;
      this.parryCooldown = this.parryMaxCooldown;
      soundEngine.playSword(1);
    }

    if (potionJust) {
      this.useQuickPotion();
    }

    if (jumpJust) {
      this.jumpBufferTimer = 0.12;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Interact check (chests, lore, Mira, exit)
    if (interactJust) {
      this.tryInteract();
    }

    const upgrades = this.getUpgrades();

    // Active Skill 1: Shadow Dash (with i-frames, afterimages & attack-cancel)
    if (
      dashJust &&
      (this.dashCooldown <= 0 || this.devCheats.infiniteSkills) &&
      this.dashTimer <= 0 &&
      this.hollowFlameActive <= 0.14 &&
      this.attackTimer <= 0.14 &&
      !this.climbing
    ) {
      this.attackTimer = 0;
      this.queuedAttack = false;
      this.divingSlam = false;
      const dashDir: 1 | -1 = rightHeld ? 1 : leftHeld ? -1 : this.facing;
      this.castShadowDash(dashDir);
    }

    // Active Skill 2: Hollow Flame
    if (
      specialJust &&
      (this.hollowFlameCooldown <= 0 || this.devCheats.infiniteSkills) &&
      this.attackTimer <= 0 &&
      this.dashTimer <= 0
    ) {
      this.castHollowFlame();
    }

    // Active Skill 3: Energy Burst (radial AoE shockwave + knockback + projectile shatter)
    if (burstJust && (this.burstCooldown <= 0 || this.devCheats.infiniteSkills) && this.dashTimer <= 0) {
      this.castEnergyBurst();
    }

    // Active Skill 4: Shadow Form (temporary invulnerability + speed surge + dark veil)
    if (shadowFormJust && (this.shadowFormCooldown <= 0 || this.devCheats.infiniteSkills)) {
      this.castShadowForm();
    }

    // Dive Slam (S / Down + Attack while airborne) or Fast Chained Sword Combo (1 -> 2 -> 3 -> 4)
    if (attackJust && this.hollowFlameActive <= 0.14) {
      if (!this.grounded && !this.climbing && downHeld && !this.divingSlam) {
        this.divingSlam = true;
        this.dashTimer = 0;
        this.pvx *= 0.25;
        this.pvy = 405;
        this.comboStep = 3;
        this.activeComboMeta = null;
        this.attackTimer = 0.24;
        this.attackHitIds.clear();
        this.invulnTimer = Math.max(this.invulnTimer, 0.16);
        soundEngine.playSword(3);
        this.spawnPurpleBurst(this.px + this.pw / 2, this.py + this.ph, 7);
      } else if (this.attackTimer > 0) {
        // Queue next chained combo strike or immediately cancel late swing recovery
        const cancelWindow = this.activeComboMeta?.cancelAfter ?? 0.085;
        if (this.attackTimer <= cancelWindow) {
          if (rightHeld) this.facing = 1;
          else if (leftHeld) this.facing = -1;
          this.queuedAttack = false;
          this.startAttack();
        } else {
          this.queuedAttack = true;
        }
      } else {
        this.startAttack();
      }
    }

    if (this.attackTimer > 0) {
      this.attackTimer -= dt;
      this.evaluatePlayerSwordHit();
      const cancelWindow = this.activeComboMeta?.cancelAfter ?? 0.05;
      if (this.queuedAttack && this.attackTimer <= cancelWindow) {
        this.queuedAttack = false;
        if (rightHeld) this.facing = 1;
        else if (leftHeld) this.facing = -1;
        this.startAttack();
      }
    }

    // Ladder Climbing
    const ladder = this.findOverlappingLadder();
    if (ladder && (upHeld || (downHeld && !this.grounded))) {
      this.climbing = true;
      this.dashTimer = 0;
      this.pvy = 0;
      this.pvx = 0;
      this.px += (ladder.x + 8 - (this.px + this.pw / 2)) * Math.min(1, dt * 12);
    }
    if (!ladder) {
      this.climbing = false;
    }

    const shadowMult = this.shadowFormActive > 0 ? 1.42 : 1;
    const sens =
      (this.settings.sensitivity || 1) *
      (1 + upgrades.agilityLevel * 0.08) *
      shadowMult *
      (this.devCheats.speedMultiplier || 1);
    const dir = (rightHeld ? 1 : 0) - (leftHeld ? 1 : 0);

    if (this.shadowFormActive > 0 && Math.floor(this.elapsed * 60) % 3 === 0 && (Math.abs(this.pvx) > 30 || !this.grounded)) {
      const frames = this.sprites.rook[this.animState];
      this.afterimages.push({
        x: this.px + this.pw / 2,
        y: this.py + this.ph - 45,
        facing: this.facing,
        frame: frames[0],
        life: 0.2,
      });
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.pvx = this.facing * 290 * shadowMult;
      this.pvy = 0;
      if (this.dashTimer <= 0) {
        this.pvx = this.facing * Math.min(Math.abs(this.pvx), this.movementPhysics.maxSpeed * sens);
      }
      if (Math.floor(this.elapsed * 60) % 2 === 0) {
        const frames = this.sprites.rook[this.animState];
        this.afterimages.push({
          x: this.px + this.pw / 2,
          y: this.py + this.ph - 45,
          facing: this.facing,
          frame: frames[0],
          life: 0.16,
        });
      }
    } else if (this.climbing) {
      this.pvy = (downHeld ? 1 : upHeld ? -1 : 0) * CLIMB_SPEED;
      this.pvx = dir * (this.movementPhysics.maxSpeed * 0.45);
      if (this.jumpBufferTimer > 0) {
        this.climbing = false;
        this.pvy = JUMP_VEL * 0.9;
        this.jumpBufferTimer = 0;
        soundEngine.playJump(false);
      }
    } else {
      // Horizontal movement delegated to GameView physical acceleration & friction curve
      const phys = this.movementPhysics;
      if (phys.stepVelocity) {
        this.pvx = phys.stepVelocity(
          {
            vx: this.pvx,
            dir,
            grounded: this.grounded,
            attacking: this.attackTimer > 0,
            sensitivity: sens,
            dt,
          },
          phys
        );
      } else {
        const attackSlow = this.attackTimer > 0 ? 0.55 : 1;
        const maxVx = phys.maxSpeed * sens * attackSlow;
        const targetVx = dir * maxVx;
        if (dir !== 0) {
          const reversing = this.pvx !== 0 && Math.sign(dir) !== Math.sign(this.pvx);
          const accelRate = reversing
            ? phys.turnAcceleration * (this.grounded ? 1 : 0.7)
            : this.grounded
            ? phys.groundAcceleration
            : phys.airAcceleration;
          const step = accelRate * sens * dt;
          this.pvx =
            Math.abs(targetVx - this.pvx) <= step
              ? targetVx
              : this.pvx + Math.sign(targetVx - this.pvx) * step;
        } else {
          const frictionRate = this.grounded ? phys.groundFriction : phys.airFriction;
          const frictionStep = frictionRate * dt;
          this.pvx =
            Math.abs(this.pvx) <= Math.max(frictionStep, phys.stopThreshold)
              ? 0
              : this.pvx - Math.sign(this.pvx) * frictionStep;
        }
      }

      if (dir !== 0 && this.attackTimer <= 0) {
        this.facing = dir > 0 ? 1 : -1;
      }

      // Coyote & Jump
      if (this.grounded) {
        this.coyoteTimer = 0.11;
        this.canDoubleJump = this.saveData.doubleJumpUnlocked;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }

      // Drop through one-way platform
      if (downHeld && this.jumpBufferTimer > 0 && this.grounded && this.isOnOneWayPlatform()) {
        this.dropThroughTimer = 0.22;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.py += 3;
      } else if (this.jumpBufferTimer > 0) {
        if (this.coyoteTimer > 0) {
          this.pvy = JUMP_VEL;
          this.grounded = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          soundEngine.playJump(false);
          this.spawnDust(this.px + this.pw / 2, this.py + this.ph, 5);
        } else if (this.canDoubleJump) {
          this.pvy = DOUBLE_JUMP_VEL;
          this.canDoubleJump = false;
          this.jumpBufferTimer = 0;
          soundEngine.playJump(true);
          this.spawnPurpleBurst(this.px + this.pw / 2, this.py + this.ph, 8);
        }
      }

      // Variable jump cut
      if (!jumpHeld && this.pvy < -110) {
        this.pvy += GRAVITY * dt * 1.4;
      }

      this.pvy = Math.min(460, this.pvy + GRAVITY * dt);
    }

    // Carry player with moving platform when grounded on one
    if (this.ridingPlatformIdx !== null && this.grounded && !this.climbing && this.dashTimer <= 0) {
      const mp = this.movingPlatforms[this.ridingPlatformIdx];
      if (mp) {
        this.px += mp.dx;
        this.py += mp.dy;
      }
    }

    // Move & Collide X
    this.px += this.pvx * dt;
    this.resolveHorizontalCollisions();

    // Boss arena walls clamp
    if (this.bossLocked && this.level.bossArena) {
      this.px = Math.max(
        this.level.bossArena.leftWallX + 4,
        Math.min(this.level.bossArena.rightWallX - this.pw - 4, this.px)
      );
    } else {
      this.px = Math.max(4, Math.min(this.level.width - this.pw - 4, this.px));
    }

    // Move & Collide Y
    const prevTop = this.py;
    const prevBottom = this.py + this.ph;
    const preLandVy = this.pvy;
    this.py += this.pvy * dt;
    this.wasGrounded = this.grounded;
    this.resolveVerticalCollisions(prevBottom, prevTop, preLandVy, dt);
    if (!this.wasGrounded && this.grounded) {
      this.landingSquashTimer = this.divingSlam ? 0.16 : 0.11;
      this.spawnDust(this.px + this.pw / 2, this.py + this.ph, this.divingSlam || preLandVy > 320 ? 8 : 4);
      if (this.divingSlam) {
        this.divingSlam = false;
        this.shake(0.26, 5.2);
        soundEngine.playHit(true);
        const cx = this.px + this.pw / 2;
        const cy = this.py + this.ph;
        this.shockwaves.push({
          x: cx,
          y: cy - 2,
          maxR: 46,
          life: 0.24,
          maxLife: 0.24,
          color: '#FF6B8B',
          secondary: '#9A78F5',
        });
        const slamDmg = this.devCheats.oneHitKill ? 9999 : 26 + this.getUpgrades().bladeLevel * 5;
        for (const enemy of this.enemies) {
          if (enemy.state === 'dead') continue;
          const ecx = enemy.x + enemy.w / 2;
          const ecy = enemy.y + enemy.h / 2;
          if (Math.hypot(ecx - cx, ecy - cy) <= 56) {
            this.hitEnemy(enemy, slamDmg, ecx >= cx ? 130 : -130, true);
          }
        }
      } else if (preLandVy > 290) {
        this.shake(0.14, 2.8);
      }
    }
    if (this.climbing) {
      this.divingSlam = false;
    }
    if (this.landingSquashTimer > 0) {
      this.landingSquashTimer = Math.max(0, this.landingSquashTimer - dt);
    }

    // Abyss fall check
    if (this.py > this.level.height + 24) {
      this.damagePlayer(34, 0);
      if (this.hp > 0) {
        this.px = this.spawnX;
        this.py = this.spawnY;
        this.pvx = 0;
        this.pvy = 0;
      }
    }

    // Spikes / environmental hazard check
    for (const hz of this.level.hazards) {
      if (
        this.px + this.pw - 2 > hz.x &&
        this.px + 2 < hz.x + hz.w &&
        this.py + this.ph > hz.y + 6 &&
        this.py < hz.y + 16
      ) {
        this.damagePlayer(22, this.px < hz.x + hz.w / 2 ? -145 : 145);
      }
    }

    // Subtle ominous cursed wisps drifting off Rook's body (intensified in Shadow Form)
    this.auraEmitTimer -= dt;
    if (this.auraEmitTimer <= 0) {
      this.auraEmitTimer = this.shadowFormActive > 0 ? 0.03 : this.hollowFlameActive > 0 ? 0.045 : 0.16;
      this.spawnRookOminousAura();
    }

    // Footstep dust & rhythm
    if (this.grounded && Math.abs(this.pvx) > 45 && this.attackTimer <= 0) {
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.footstepTimer = 0.24;
        this.spawnDust(this.px + this.pw / 2 - this.facing * 4, this.py + this.ph, 1);
      }
    }

    // Choose Animation State
    if (this.hollowFlameActive > 0.14) {
      this.animState = 'special';
    } else if (this.attackTimer > 0) {
      this.animState =
        this.comboStep >= 4
          ? 'special'
          : this.comboStep === 3
          ? 'attack3'
          : this.comboStep === 2
          ? 'attack2'
          : 'attack1';
    } else if (this.hitFlashTimer > 0.12) {
      this.animState = 'hurt';
    } else if (this.climbing) {
      this.animState = 'climb';
    } else if (!this.grounded) {
      this.animState = this.pvy < 0 ? 'jump' : 'fall';
    } else if (Math.abs(this.pvx) > 16) {
      this.animState = 'run';
    } else {
      this.animState = 'idle';
    }
  }

  private startAttack() {
    const upgrades = this.getUpgrades();
    const weapon = this.getActiveWeapon();
    const rawCfg = this.comboCombat.evaluateComboStep({
      currentStep: this.comboStep,
      comboHits: this.comboHits,
      grounded: this.grounded,
      inShadowForm: this.shadowFormActive > 0,
      bladeLevel: upgrades.bladeLevel,
      agilityLevel: upgrades.agilityLevel,
    });
    const speedDiv = Math.max(0.75, weapon.speedMult);
    const stepCfg: ComboStepResult = {
      ...rawCfg,
      duration: rawCfg.duration / speedDiv,
      cancelAfter: rawCfg.cancelAfter / speedDiv,
      hitWindowStart: rawCfg.hitWindowStart / speedDiv,
      reach: rawCfg.reach + weapon.reachBonus,
      baseDamage: Math.round(rawCfg.baseDamage * weapon.damageMult),
      arcColor: rawCfg.nextStep >= 4 ? weapon.arcColor : weapon.arcColor,
    };
    this.activeComboMeta = stepCfg;
    this.comboStep = stepCfg.nextStep;
    this.attackTimer = stepCfg.duration;
    this.comboResetTimer = stepCfg.comboResetWindow;
    this.animTimer = 0;
    this.attackHitIds.clear();

    // Forward combat lunge keeps consecutive strikes snappy & relentless
    this.pvx = this.facing * Math.max(Math.abs(this.pvx) * 0.35 + stepCfg.lungeVx, stepCfg.lungeVx);
    this.slashArcs.push({
      x: this.px + (this.facing > 0 ? this.pw + 6 : -14),
      y: this.py + 2,
      facing: this.facing,
      step: this.comboStep,
      life: stepCfg.finisherWave ? 0.18 : 0.13,
      color: stepCfg.arcColor,
    });

    if (weapon.launchesCrescent && (this.comboStep === 2 || this.comboStep === 4)) {
      this.projectiles.push({
        x: this.px + (this.facing > 0 ? this.pw : -12),
        y: this.py + 7,
        vx: this.facing * 255,
        vy: 0,
        w: 12,
        h: 10,
        fromPlayer: true,
        damage: this.devCheats.oneHitKill ? 9999 : 16 + upgrades.bladeLevel * 4,
        color: '#D8B4FE',
        life: 0.44,
      });
    }

    if (stepCfg.finisherWave) {
      this.shake(0.2, 4.4);
      const fx = this.px + (this.facing > 0 ? this.pw + 12 : -12);
      const fy = this.py + this.ph * 0.48;
      this.spawnPurpleBurst(fx, fy, 10);
      this.shockwaves.push({
        x: fx,
        y: fy,
        maxR: 34,
        life: 0.18,
        maxLife: 0.18,
        color: weapon.arcColor,
        secondary: '#FF6B8B',
      });
    }
    soundEngine.playSword(this.comboStep);
  }

  private castShadowDash(dashDir: 1 | -1) {
    this.facing = dashDir;
    this.dashTimer = 0.16;
    this.dashCooldown = this.dashMaxCooldown;
    this.invulnTimer = Math.max(this.invulnTimer, 0.21);
    this.pvx = dashDir * 290;
    this.pvy = 0;
    this.shake(0.11, 2.4);
    soundEngine.playSword(2);
    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;
    this.spawnPurpleBurst(cx, cy, 8);
    this.shockwaves.push({
      x: cx,
      y: cy,
      maxR: 26,
      life: 0.16,
      maxLife: 0.16,
      color: '#5BA39E',
      secondary: '#A3F0E7',
    });
    this.pushHud();
  }

  private castHollowFlame() {
    const flameBonus = this.getUpgrades().flameLevel * 8;
    this.hollowFlameCooldown = this.hollowFlameMaxCooldown;
    this.hollowFlameActive = 0.45;
    this.attackTimer = 0;
    this.queuedAttack = false;
    this.dashTimer = 0;
    this.animTimer = 0;
    this.animState = 'special';
    this.shake(0.22, 4.2);
    soundEngine.playHollowFlame();
    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;
    this.spawnPurpleBurst(cx, cy, 18);
    this.shockwaves.push({
      x: cx,
      y: cy,
      maxR: 48,
      life: 0.24,
      maxLife: 0.24,
      color: '#9A78F5',
      secondary: '#D6C4FF',
    });
    this.pushHud();

    const waveDmg = this.devCheats.oneHitKill ? 9999 : 36 + flameBonus;
    const novaDmg = this.devCheats.oneHitKill ? 9999 : 30 + flameBonus;

    // Launch fast Hollow Flame slash wave
    this.projectiles.push({
      x: this.px + (this.facing > 0 ? this.pw : -14),
      y: this.py + 6,
      vx: this.facing * 265,
      vy: 0,
      w: 16,
      h: 16,
      fromPlayer: true,
      damage: waveDmg,
      color: '#9F7AEA',
      life: 0.78,
    });

    // Immediate close-range Hollow Flame nova damage
    for (const enemy of this.enemies) {
      if (enemy.state === 'dead') continue;
      const dx = enemy.x + enemy.w / 2 - cx;
      const dy = enemy.y + enemy.h / 2 - cy;
      if (Math.hypot(dx, dy) < 62) {
        this.hitEnemy(enemy, novaDmg, dx >= 0 ? 150 : -150, true);
      }
    }
  }

  private castShadowForm() {
    this.shadowFormCooldown = this.shadowFormMaxCooldown;
    this.shadowFormActive = this.shadowFormDuration;
    this.invulnTimer = Math.max(this.invulnTimer, this.shadowFormDuration);
    this.shake(0.22, 4.0);
    soundEngine.playHollowFlame();
    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;

    this.shockwaves.push({
      x: cx,
      y: cy,
      maxR: 54,
      life: 0.28,
      maxLife: 0.28,
      color: '#493477',
      secondary: '#09080D',
    });

    for (let i = 0; i < 20; i++) {
      const ang = (Math.PI * 2 * i) / 20 + Math.random() * 0.3;
      const spd = 45 + Math.random() * 90;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: i % 2 === 0 ? 4 : 3,
        color: i % 3 === 0 ? '#8D6CE8' : '#171321',
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        gravity: -18,
        drag: 2.6,
        kind: 'smoke',
        alpha: 0.82,
      });
    }
    this.pushHud();
  }

  private castEnergyBurst() {
    const upgrades = this.getUpgrades();
    const radius = 84 + upgrades.flameLevel * 8;
    const dmg = this.devCheats.oneHitKill ? 9999 : 28 + upgrades.flameLevel * 8 + upgrades.bladeLevel * 4;

    this.burstCooldown = this.burstMaxCooldown;
    this.burstActive = 0.36;
    this.invulnTimer = Math.max(this.invulnTimer, 0.28);
    this.attackTimer = 0;
    this.queuedAttack = false;
    this.animTimer = 0;
    this.animState = 'special';
    this.shake(0.32, 6.0);
    soundEngine.playHollowFlame();
    soundEngine.playHit(true);

    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;

    this.shockwaves.push({
      x: cx,
      y: cy,
      maxR: radius,
      life: 0.34,
      maxLife: 0.34,
      color: '#FF6B8B',
      secondary: '#9A78F5',
    });

    // Radial crimson/violet/gold burst particles
    for (let i = 0; i < 24; i++) {
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      const spd = 120 + Math.random() * 140;
      const color = i % 3 === 0 ? '#FF6B8B' : i % 3 === 1 ? '#D6C4FF' : '#F7DC88';
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: i % 2 === 0 ? 3 : 2,
        color,
        life: 0.28 + Math.random() * 0.16,
        maxLife: 0.44,
        gravity: 40,
        drag: 3.4,
        kind: 'spark',
      });
    }

    // Shatter nearby hostile projectiles
    for (const pr of this.projectiles) {
      if (pr.fromPlayer || pr.life <= 0) continue;
      const px = pr.x + pr.w / 2;
      const py = pr.y + pr.h / 2;
      if (Math.hypot(px - cx, py - cy) <= radius) {
        pr.life = 0;
        this.spawnSwordClash(px, py, true, true);
      }
    }

    // AoE radial damage + strong outward knockback
    for (const enemy of this.enemies) {
      if (enemy.state === 'dead') continue;
      const ecx = enemy.x + enemy.w / 2;
      const ecy = enemy.y + enemy.h / 2;
      const dx = ecx - cx;
      const dy = ecy - cy;
      if (Math.hypot(dx, dy) <= radius) {
        this.hitEnemy(enemy, dmg, dx >= 0 ? 185 : -185, true, true);
      }
    }

    // Shatter nearby breakable crates/barrels/planks within Energy Burst radius
    for (const brk of this.breakables) {
      if (brk.broken) continue;
      const bcx = brk.x + brk.w / 2;
      const bcy = brk.y + brk.h / 2;
      if (Math.hypot(bcx - cx, bcy - cy) <= radius) {
        this.damageBreakable(brk, 'skill_burst', 260);
      }
    }

    this.pushHud();
  }

  private triggerPogoBounce(bounceX: number, bounceY: number) {
    this.pvy = Math.min(this.pvy, -252);
    this.canDoubleJump = this.saveData.doubleJumpUnlocked;
    this.pogoBounceCooldown = 0.18;
    this.shockwaves.push({
      x: bounceX,
      y: bounceY,
      maxR: 22,
      life: 0.18,
      maxLife: 0.18,
      color: '#F7DC88',
      secondary: '#9A78F5',
    });
    this.spawnGoldSparks(bounceX, bounceY, 7);
  }

  private evaluatePlayerSwordHit() {
    const stepMeta = this.activeComboMeta;
    const winStart = stepMeta?.hitWindowStart ?? 0.2;
    const winEnd = stepMeta?.hitWindowEnd ?? 0.02;
    if (this.attackTimer > winStart || this.attackTimer < winEnd) return;

    const bladeBonus = this.getUpgrades().bladeLevel * 5;
    const reach = stepMeta?.reach ?? (this.comboStep === 3 ? 38 : 30);
    const hx = this.facing > 0 ? this.px + this.pw - 4 : this.px - reach + 4;
    const hy = this.py - 4;
    const hw = reach;
    const hh = this.ph + 12;
    const baseDmg = this.devCheats.oneHitKill
      ? 9999
      : stepMeta?.baseDamage ?? (this.comboStep === 3 ? 30 : this.comboStep === 2 ? 20 : 15) + bladeBonus;
    const knockMag = stepMeta?.knockbackVx ?? (this.comboStep >= 3 ? 140 : 90);
    const isHeavyStep = stepMeta?.heavy ?? this.comboStep >= 3;

    // Bounce / Deflect incoming enemy projectiles right back at enemies!
    for (const pr of this.projectiles) {
      if (pr.fromPlayer || pr.life <= 0) continue;
      if (hx < pr.x + pr.w && hx + hw > pr.x && hy < pr.y + pr.h && hy + hh > pr.y) {
        pr.fromPlayer = true;
        pr.vx = this.facing * Math.max(230, Math.abs(pr.vx) * 1.45);
        pr.vy = -8;
        pr.damage = this.devCheats.oneHitKill ? 9999 : Math.max(26, pr.damage * 2);
        pr.color = '#F7DC88';
        pr.life = 1.45;
        const clashX = pr.x + pr.w / 2;
        const clashY = pr.y + pr.h / 2;
        this.spawnSwordClash(clashX, clashY, true, true);
        this.shockwaves.push({
          x: clashX,
          y: clashY,
          maxR: 24,
          life: 0.18,
          maxLife: 0.18,
          color: '#F7DC88',
          secondary: '#FFFFFF',
        });
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.045);
        this.shake(0.14, 3.2);
        soundEngine.playHit(true);
      }
    }

    // Aerial Spike Pogo Bounce (striking hazards mid-air bounces Rook up safely)
    if (!this.grounded && this.pogoBounceCooldown <= 0) {
      for (const hz of this.level.hazards) {
        if (hx < hz.x + hz.w && hx + hw > hz.x && hy < hz.y + 18 && hy + hh > hz.y) {
          this.triggerPogoBounce(this.px + this.pw / 2, hz.y + 2);
          this.spawnSwordClash(this.px + this.pw / 2, hz.y + 2, false, true);
          soundEngine.playHit(false);
          break;
        }
      }
    }

    for (const enemy of this.enemies) {
      if (enemy.state === 'dead' || this.attackHitIds.has(enemy.id)) continue;
      if (hx < enemy.x + enemy.w && hx + hw > enemy.x && hy < enemy.y + enemy.h && hy + hh > enemy.y) {
        this.attackHitIds.add(enemy.id);
        const isWeaponClash = enemy.state === 'windup' || enemy.state === 'attack';
        const dmg = this.devCheats.oneHitKill ? 9999 : isWeaponClash ? Math.round(baseDmg * 1.35) : baseDmg;
        this.hitEnemy(
          enemy,
          dmg,
          this.facing * knockMag,
          isHeavyStep || isWeaponClash,
          isWeaponClash
        );
        // Aerial Strike Pogo Bounce off enemies
        if (!this.grounded && this.pogoBounceCooldown <= 0) {
          this.triggerPogoBounce(this.px + this.pw / 2, this.py + this.ph);
        }
      }
    }

    // Strike breakable crates / cursed barrels / fragile planks
    for (const brk of this.breakables) {
      if (brk.broken || this.attackHitIds.has(brk.id)) continue;
      if (hx < brk.x + brk.w && hx + hw > brk.x && hy < brk.y + brk.h && hy + hh > brk.y) {
        this.attackHitIds.add(brk.id);
        const brokenNow = this.damageBreakable(
          brk,
          isHeavyStep ? 'sword_heavy' : 'sword_light',
          isHeavyStep ? 220 : 145
        );
        if (!this.grounded && this.pogoBounceCooldown <= 0 && !brokenNow) {
          this.triggerPogoBounce(this.px + this.pw / 2, brk.y);
        }
      }
    }
  }

  private hitEnemy(
    enemy: EnemyRuntime,
    dmg: number,
    knockVx: number,
    heavy: boolean,
    isCounter = false
  ) {
    // Iron Juggernaut raises a heavy tower shield against light frontal slashes
    const isShieldedFront =
      enemy.kind === 'iron_juggernaut' &&
      enemy.state !== 'attack' &&
      enemy.state !== 'recover' &&
      enemy.state !== 'hurt' &&
      !heavy &&
      !isCounter &&
      !this.devCheats.oneHitKill &&
      Math.sign(this.px + this.pw / 2 - (enemy.x + enemy.w / 2)) === enemy.facing;

    if (isShieldedFront) {
      const chipDmg = 3;
      enemy.hp = Math.max(1, enemy.hp - chipDmg);
      enemy.hitFlash = 0.08;
      this.pvx = -this.facing * 95;
      this.shake(0.1, 2.0);
      soundEngine.playHit(false);
      const shieldX = enemy.x + (enemy.facing > 0 ? enemy.w : 0);
      const shieldY = enemy.y + enemy.h * 0.48;
      this.spawnGoldSparks(shieldX, shieldY, 7);
      this.emitWeaponImpact(shieldX, shieldY, 'enemy_guard', this.facing);
      this.floatingTexts.push({
        x: shieldX,
        y: enemy.y - 4,
        vy: -24,
        text: this.settings.language === 'ar' ? 'صدّ!' : 'GUARD!',
        color: '#F7DC88',
        life: 0.48,
      });
      return;
    }

    this.comboHits += 1;
    this.stageMaxCombo = Math.max(this.stageMaxCombo, this.comboHits);
    if (this.comboHits >= 10) {
      this.unlockAchievement('combo_tempest');
    }
    this.comboDecayTimer = this.comboCombat.comboStreakTimeout;
    enemy.hp -= dmg;
    enemy.hitFlash = 0.16;
    if (
      !this.isBossKind(enemy.kind) &&
      enemy.kind !== 'cursed_guardian' &&
      enemy.kind !== 'iron_juggernaut'
    ) {
      enemy.vx = knockVx;
      enemy.vy = -75;
      enemy.state = 'hurt';
      enemy.stateTimer = 0.22;
    }
    this.hitstopTimer = heavy ? 0.052 : 0.026;
    this.shake(isCounter ? 0.24 : heavy ? 0.2 : 0.12, isCounter ? 5.2 : heavy ? 4.4 : 2.6);
    soundEngine.playHit(heavy);

    const cx = enemy.x + enemy.w / 2;
    const cy = enemy.y + enemy.h / 2;
    const clashX = (this.px + this.pw / 2 + cx) * 0.5;
    this.spawnSwordClash(clashX, cy - 2, heavy, isCounter);
    this.spawnCrimsonSparks(cx, cy, heavy ? 12 : 6);
    this.emitWeaponImpact(
      clashX,
      cy - 2,
      heavy || isCounter || this.comboStep >= 4 ? 'enemy_heavy' : 'enemy_hit',
      this.facing
    );
    if (isCounter) {
      this.spawnGoldSparks(clashX, cy - 2, 8);
    }
    this.floatingTexts.push({
      x: cx,
      y: enemy.y - 4,
      vy: -28,
      text: isCounter ? `${dmg}!` : `${dmg}`,
      color: isCounter ? '#F7DC88' : heavy ? '#C7385B' : '#EAE6F3',
      life: 0.58,
    });

    if (enemy.hp <= 0) {
      enemy.hp = 0;
      enemy.state = 'dead';
      enemy.stateTimer = 0.7;
      this.recordEnemyKill(enemy.kind);
      this.spawnEnemyDefeatBurst(enemy);
      if (this.isBossKind(enemy.kind)) {
        this.onBossDefeated(enemy);
      } else {
        this.shake(
          enemy.kind === 'cursed_guardian' || enemy.kind === 'iron_juggernaut' ? 0.28 : 0.18,
          enemy.kind === 'cursed_guardian' || enemy.kind === 'iron_juggernaut' ? 5.2 : 3.6
        );
        // Drop Crimson Soul Orb to heal ROOK if hurt, or bonus coins
        this.soulOrbs.push({
          x: cx,
          y: cy,
          vy: -90,
          heal: 12,
          life: 8,
        });
      }
    }
  }

  private recordStageClear(levelIndex: number): StageRankRecord {
    const targetSec = 110 + levelIndex * 10;
    const score =
      (this.stageTimeSec <= targetSec ? 2 : this.stageTimeSec <= targetSec * 1.45 ? 1 : 0) +
      (this.stageDamageCount === 0 ? 3 : this.stageDamageCount <= 3 ? 1 : 0) +
      (this.stageMaxCombo >= 8 ? 2 : this.stageMaxCombo >= 4 ? 1 : 0);
    const grade: StageRankGrade = score >= 6 ? 'S' : score >= 4 ? 'A' : score >= 2 ? 'B' : 'C';
    const record: StageRankRecord = {
      rank: grade,
      bestTimeSec: Math.round(this.stageTimeSec),
      maxCombo: this.stageMaxCombo,
      noDamage: this.stageDamageCount === 0,
    };
    this.lastStageRank = record;

    const prev = this.saveData.stageRanks?.[levelIndex];
    const order: Record<StageRankGrade, number> = { S: 4, A: 3, B: 2, C: 1 };
    const merged: StageRankRecord = prev
      ? {
          rank: order[record.rank] >= order[prev.rank] ? record.rank : prev.rank,
          bestTimeSec: Math.min(prev.bestTimeSec, record.bestTimeSec),
          maxCombo: Math.max(prev.maxCombo, record.maxCombo),
          noDamage: prev.noDamage || record.noDamage,
        }
      : record;
    this.saveData = {
      ...this.saveData,
      stageRanks: {
        ...(this.saveData.stageRanks ?? {}),
        [levelIndex]: merged,
      },
    };
    if (this.stageDamageCount === 0) {
      this.unlockAchievement('untouchable');
    }
    return record;
  }

  private onBossDefeated(boss: EnemyRuntime) {
    this.bossDefeated = true;
    this.bossLocked = false;
    this.hitstopTimer = 0.09;
    this.shake(0.58, 6.8);
    this.spawnPurpleBurst(boss.x + boss.w / 2, boss.y + boss.h / 2, 28);
    const diff = this.getDifficultyMultipliers();

    // Boss Rush Chain Handling
    if (this.bossRushState?.active) {
      this.saveData.coins += Math.round(35 * diff.coinMult);
      this.callbacks.onSaveUpdate({ ...this.saveData });
      const nextRound = this.bossRushState.round + 1;
      if (nextRound < this.bossRushRounds.length) {
        this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.4));
        this.checkpointNoticeTimer = 2.4;
        this.checkpointMessageAr = `سقط الزعيم! الانتقال إلى الجولة ${nextRound + 1}...`;
        this.checkpointMessageEn = `Boss Defeated! Advancing to Round ${nextRound + 1}...`;
        this.pushHud();
        window.setTimeout(() => {
          this.startBossRush(nextRound);
        }, 1100);
      } else {
        const clearSec = Math.round(this.bossRushState.elapsedSec);
        const prevBest = this.saveData.bossRushBestSec;
        this.saveData = {
          ...this.saveData,
          coins: this.saveData.coins + Math.round(110 * diff.coinMult),
          bossRushBestSec: prevBest ? Math.min(prevBest, clearSec) : clearSec,
        };
        this.callbacks.onSaveUpdate({ ...this.saveData });
        this.unlockAchievement('boss_rush_champ');
        soundEngine.setMusicMood('memory', this.level.theme, null);
        this.recordStageClear(this.level.index);
        this.pushHud();
        window.setTimeout(() => {
          this.callbacks.onScreenStateChange('VICTORY');
        }, 900);
      }
      return;
    }

    if (this.level.index === 0) {
      // Stage 1 Boss defeated: immediately unlock Stage 2 sequentially & open path to Mira
      soundEngine.setMusicMood('explore', this.level.theme, null);
      if (!this.saveData.completedLevels.includes(0)) {
        this.saveData.completedLevels.push(0);
      }
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, 1);
      this.saveData.coins += Math.round(35 * diff.coinMult);
      this.recordStageClear(0);
      this.callbacks.onSaveUpdate({ ...this.saveData });
      for (let i = -1; i <= 1; i += 2) {
        this.soulOrbs.push({
          x: boss.x + boss.w / 2 + i * 14,
          y: boss.y + boss.h / 2,
          vy: -115,
          heal: 20,
          life: 12,
        });
      }
      this.checkpointNoticeTimer = 4.2;
      this.checkpointMessageAr = 'سقط حارس الشاطئ الغارق! الطريق نحو ميرا مفتوح الآن.';
      this.checkpointMessageEn = 'The Abyssal Shore Warden has fallen! Proceed to Mira by the lighthouse.';
      this.pushHud();
      return;
    }

    // Stages 2–14 Boss defeated: Progression, Relic reward & Finale check
    soundEngine.setMusicMood('memory', this.level.theme, null);
    const isFinalStage = this.level.index >= LEVELS.length - 1;
    const rewardId =
      this.level.bossArena?.rewardItemId ??
      (this.level.index === 1 ? 'royal_ring' : isFinalStage ? 'tide_heart_seal' : undefined);

    if (rewardId && !this.saveData.inventory.includes(rewardId)) {
      this.saveData.inventory.push(rewardId);
    }
    if (!this.saveData.completedLevels.includes(this.level.index)) {
      this.saveData.completedLevels.push(this.level.index);
    }
    if (!isFinalStage) {
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, this.level.index + 1);
      this.saveData.lastCheckpoint = undefined;
    }
    this.saveData.coins += Math.round((50 + this.level.index * 8) * diff.coinMult);
    this.recordStageClear(this.level.index);
    if (isFinalStage) {
      this.unlockAchievement('last_heir');
    }
    this.callbacks.onSaveUpdate({ ...this.saveData });
    this.pushHud();

    window.setTimeout(() => {
      const targetScreen: GameScreenState = isFinalStage ? 'VICTORY' : 'CHAPTER_CLEAR';
      const victoryScene = this.getVictoryCutscene(this.level);
      if (victoryScene) {
        this.triggerCutscene(victoryScene, () => {
          this.callbacks.onScreenStateChange(targetScreen);
        });
      } else if (this.level.victoryDialogue.length > 0) {
        this.triggerDialogue(this.level.victoryDialogue, () => {
          this.callbacks.onScreenStateChange(targetScreen);
        });
      } else {
        this.callbacks.onScreenStateChange(targetScreen);
      }
    }, 900);
  }

  private handleSuccessfulParry(knockDir: number) {
    const isPerfect = this.perfectParryTimer > 0;
    this.parryTimer = 0;
    this.perfectParryTimer = 0;
    this.invulnTimer = Math.max(this.invulnTimer, isPerfect ? 0.48 : 0.34);
    this.parryCooldown = isPerfect ? 0.16 : 0.65;
    this.pvx = knockDir * 55;
    if (isPerfect) {
      this.hp = Math.min(this.maxHp, this.hp + 8);
      this.comboHits += 1;
      this.comboDecayTimer = this.comboCombat.comboStreakTimeout;
    }
    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;
    this.hitstopTimer = isPerfect ? 0.06 : 0.032;
    this.shake(isPerfect ? 0.2 : 0.12, isPerfect ? 4.4 : 2.6);
    soundEngine.playParry(isPerfect);
    this.spawnGoldSparks(cx + this.facing * 8, cy, isPerfect ? 14 : 8);
    this.shockwaves.push({
      x: cx + this.facing * 6,
      y: cy,
      maxR: isPerfect ? 34 : 22,
      life: 0.2,
      maxLife: 0.2,
      color: isPerfect ? '#F7DC88' : '#A3F0E7',
      secondary: '#FFFFFF',
    });
    this.floatingTexts.push({
      x: cx,
      y: this.py - 6,
      vy: -28,
      text: isPerfect
        ? this.settings.language === 'ar'
          ? 'صدّ مثالي!'
          : 'PARRY!'
        : this.settings.language === 'ar'
        ? 'صدّ'
        : 'BLOCK',
      color: isPerfect ? '#F7DC88' : '#A3F0E7',
      life: 0.6,
    });
    const nextParries = (this.saveData.totalParries ?? 0) + 1;
    this.saveData = {
      ...this.saveData,
      totalParries: nextParries,
    };
    this.callbacks.onSaveUpdate({ ...this.saveData });
    if (nextParries >= 5) {
      this.unlockAchievement('master_parry');
    }
    // Stagger close attacking enemies on perfect parry
    if (isPerfect) {
      for (const e of this.enemies) {
        if (e.state === 'dead' || this.isBossKind(e.kind)) continue;
        const d = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy);
        if (d < 48) {
          e.state = 'hurt';
          e.stateTimer = 0.45;
          e.vx = (e.x + e.w / 2 >= cx ? 1 : -1) * 115;
        }
      }
    }
    this.pushHud();
  }

  private damagePlayer(dmg: number, knockVx: number) {
    if (this.devCheats.godMode || this.shadowFormActive > 0 || this.invulnTimer > 0 || this.animState === 'death') {
      return;
    }
    if (this.parryTimer > 0) {
      this.handleSuccessfulParry(knockVx >= 0 ? 1 : -1);
      return;
    }
    const diff = this.getDifficultyMultipliers();
    const scaledDmg = Math.max(1, Math.round(dmg * diff.enemyDmg));
    this.stageDamageCount += 1;
    this.hp = Math.max(0, this.hp - scaledDmg);
    this.invulnTimer = 0.85;
    this.hitFlashTimer = 0.25;
    this.pvx = knockVx;
    this.pvy = -165;
    this.climbing = false;
    this.hitstopTimer = 0.045;
    this.shake(0.26, 5.4);
    soundEngine.playHurt();
    this.spawnCrimsonSparks(this.px + this.pw / 2, this.py + this.ph / 2, 10);

    if (this.hp <= 0) {
      this.animState = 'death';
      this.animTimer = 0;
      soundEngine.setMusicMood('memory', this.level.theme, null);
    }
    this.pushHud();
  }

  private updateEnemies(dt: number) {
    // Check Boss Arena trigger
    if (
      this.level.bossArena &&
      !this.bossLocked &&
      !this.bossDefeated &&
      this.px >= this.level.bossArena.triggerX
    ) {
      this.bossLocked = true;
      const arena = this.level.bossArena;
      this.recordEnemyEncounter(arena.bossKind);
      this.enemies.push(
        this.spawnEnemy(
          `boss_${arena.bossKind}`,
          arena.bossKind,
          arena.bossSpawnX,
          arena.bossSpawnY,
          arena.leftWallX + 14,
          arena.rightWallX - 48,
          arena.bossHp
        )
      );
      soundEngine.setMusicMood('boss', this.level.theme, arena.bossKind);
      this.shake(0.42, 4.8);
      if (!this.bossRushState?.active && arena.introDialogue && arena.introDialogue.length > 0) {
        const useCutscene = [0, 1, 2, 4, 5, 7, 8, 10, 11, 13].includes(this.level.index);
        if (useCutscene) {
          this.triggerCutscene(
            {
              id: `cs_boss_${this.level.index}`,
              titleAr: arena.nameAr,
              titleEn: arena.nameEn,
              subtitleAr: this.level.titleAr,
              subtitleEn: this.level.titleEn,
              bossBadgeAr: arena.nameAr,
              bossBadgeEn: arena.nameEn,
              theme: this.getBossCutsceneTheme(arena.bossKind),
              lines: arena.introDialogue,
            },
            undefined,
            arena.bossSpawnX
          );
        } else {
          this.triggerDialogue(arena.introDialogue);
        }
      }
    }

    for (const e of this.enemies) {
      if (e.state === 'dead') {
        e.stateTimer -= dt;
        continue;
      }
      e.animTimer += dt;
      if (e.hitFlash > 0) e.hitFlash -= dt;

      if (
        Math.abs(e.x + e.w / 2 - (this.camX + VIEW_W / 2)) <= VIEW_W * 0.56 &&
        Math.abs(e.y + e.h / 2 - (this.camY + VIEW_H / 2)) <= VIEW_H * 0.65
      ) {
        this.recordEnemyEncounter(e.kind);
      }

      const dx = this.px + this.pw / 2 - (e.x + e.w / 2);
      const dy = this.py + this.ph / 2 - (e.y + e.h / 2);
      const dist = Math.hypot(dx, dy);

      if (this.isBossKind(e.kind)) {
        this.updateBoss(e, dt, dx, dist);
      } else if (e.kind === 'flying_shadow' || e.kind === 'void_acolyte') {
        this.updateFlyingShadow(e, dt, dx, dy, dist);
      } else {
        this.updateGroundEnemy(e, dt, dx, dist);
      }

      // Contact damage check
      if (
        this.px + 2 < e.x + e.w - 2 &&
        this.px + this.pw - 2 > e.x + 2 &&
        this.py + 2 < e.y + e.h - 2 &&
        this.py + this.ph - 2 > e.y + 2
      ) {
        const contactDmg =
          e.kind === 'tide_heart'
            ? 28
            : e.kind === 'void_warden' || e.kind === 'admiral_veyr'
            ? 24
            : e.kind === 'clock_warden' || e.kind === 'drowned_captain'
            ? 22
            : e.kind === 'shore_warden' || e.kind === 'iron_juggernaut'
            ? 20
            : e.kind === 'cursed_guardian' || e.kind === 'plague_berserker'
            ? 17
            : 14;
        this.damagePlayer(contactDmg, dx >= 0 ? 155 : -155);
      }
    }

    this.enemies = this.enemies.filter((e) => !(e.state === 'dead' && e.stateTimer <= 0));
  }

  private randomRange(min: number, max: number) {
    return min + Math.random() * Math.max(0.05, max - min);
  }

  private approachVelocity(current: number, target: number, rate: number, dt: number): number {
    const step = rate * dt;
    if (Math.abs(target - current) <= step) return target;
    return current + Math.sign(target - current) * step;
  }

  private hasGroundAhead(e: EnemyRuntime, dir: 1 | -1): boolean {
    const probeX = dir > 0 ? e.x + e.w + 6 : e.x - 6;
    const footY = e.y + e.h;
    return this.level.platforms.some(
      (p) =>
        probeX >= p.x + 2 &&
        probeX <= p.x + p.w - 2 &&
        p.y >= footY - 8 &&
        p.y <= footY + 22
    );
  }

  private updateGroundEnemy(e: EnemyRuntime, dt: number, dx: number, dist: number) {
    const eb = this.enemyBehavior;
    const isTank = e.kind === 'cursed_guardian' || e.kind === 'iron_juggernaut';
    const aggroRange = isTank ? eb.groundAggroRange + 22 : eb.groundAggroRange;
    const speed =
      e.kind === 'plague_berserker'
        ? 76
        : e.kind === 'hollow_creature'
        ? 70
        : e.kind === 'iron_juggernaut'
        ? 38
        : e.kind === 'cursed_guardian'
        ? 44
        : e.kind === 'abyssal_marksman'
        ? 48
        : 58;
    const accel =
      e.kind === 'plague_berserker' || e.kind === 'hollow_creature'
        ? 460
        : isTank
        ? 230
        : 360;
    const friction = isTank ? 320 : 460;

    if (e.attackCooldown > 0) {
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
    }

    let atEdge = false;
    if (e.state === 'patrol') {
      if (e.x <= e.patrolMinX + 1) {
        e.facing = 1;
        atEdge = true;
      } else if (e.x + e.w >= e.patrolMaxX - 1) {
        e.facing = -1;
        atEdge = true;
      }
    }

    const groundAhead = this.hasGroundAhead(e, e.facing);

    e.decisionTimer -= dt;
    if (eb.stepEnemyState && (e.state === 'idle_pause' || e.state === 'patrol' || e.state === 'chase')) {
      const step = eb.stepEnemyState(
        {
          kind: e.kind,
          state: e.state,
          dist,
          dx,
          dy: this.py - e.y,
          atPatrolEdge: atEdge,
          hasGroundAhead: groundAhead,
          decisionTimer: e.decisionTimer,
          stateTimer: e.stateTimer,
          attackCooldown: e.attackCooldown,
          attackPattern: e.attackPattern,
          facing: e.facing,
          dt,
        },
        eb
      );
      if (step) {
        if (step.nextState) e.state = step.nextState;
        if (step.nextDecisionTimer !== undefined) e.decisionTimer = step.nextDecisionTimer;
        if (step.nextStateTimer !== undefined) e.stateTimer = step.nextStateTimer;
        if (step.nextFacing) e.facing = step.nextFacing;
        if (step.nextAttackPattern !== undefined) e.attackPattern = step.nextAttackPattern;
      }
    }

    if (e.state === 'idle_pause') {
      e.vx = this.approachVelocity(e.vx, 0, friction, dt);
    } else if (e.state === 'patrol') {
      const safeAhead = this.hasGroundAhead(e, e.facing);
      if (!safeAhead) {
        e.vx = this.approachVelocity(e.vx, 0, friction * 1.4, dt);
        e.facing = e.facing === 1 ? -1 : 1;
      } else {
        e.vx = this.approachVelocity(e.vx, e.facing * speed * 0.7, accel, dt);
      }
    } else if (e.state === 'chase') {
      e.facing = dx >= 0 ? 1 : -1;
      const canAdvance = this.hasGroundAhead(e, e.facing);
      const canRetreat = this.hasGroundAhead(e, (e.facing === 1 ? -1 : 1) as 1 | -1);
      // Marksmen keep ranged distance, forgotten pirates briefly space between attacks
      const shouldRetreat =
        (e.kind === 'abyssal_marksman' && dist < 64 && canRetreat) ||
        (e.kind === 'forgotten_pirate' && e.attackCooldown > 0.32 && dist < 24 && canRetreat);
      const holdFireRange = e.kind === 'abyssal_marksman' && dist >= 64 && dist <= 145;
      const targetVx = shouldRetreat
        ? -e.facing * speed * 0.72
        : holdFireRange || !canAdvance
        ? 0
        : e.facing * speed;
      e.vx = this.approachVelocity(e.vx, targetVx, accel * 1.15, dt);
    } else if (e.state === 'windup') {
      e.vx = this.approachVelocity(e.vx, 0, friction * 1.3, dt);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'attack';
        if (e.kind === 'abyssal_marksman' && e.attackPattern === 1) {
          e.stateTimer = 0.24;
          e.vx = -e.facing * 42;
          const muzzleX = e.x + (e.facing > 0 ? e.w + 4 : -8);
          const muzzleY = e.y + 11;
          this.spawnGoldSparks(muzzleX, muzzleY, 6);
          this.projectiles.push({
            x: muzzleX,
            y: muzzleY,
            vx: e.facing * 220,
            vy: 0,
            w: 9,
            h: 4,
            fromPlayer: false,
            damage: 16,
            color: '#A3F0E7',
            life: 1.45,
          });
        } else if (e.kind === 'forgotten_pirate' && e.attackPattern === 1) {
          // Mid-range cursed dagger/shot attack
          e.stateTimer = 0.22;
          e.vx = -e.facing * 28;
          this.spawnCrimsonSparks(e.x + (e.facing > 0 ? e.w + 4 : -4), e.y + e.h / 2, 6);
          this.projectiles.push({
            x: e.x + (e.facing > 0 ? e.w : -8),
            y: e.y + 10,
            vx: e.facing * 185,
            vy: 0,
            w: 8,
            h: 5,
            fromPlayer: false,
            damage: 14,
            color: '#C7385B',
            life: 1.3,
          });
        } else {
          e.stateTimer =
            e.kind === 'cursed_guardian' || e.kind === 'iron_juggernaut'
              ? 0.3
              : e.kind === 'plague_berserker'
              ? 0.24
              : 0.25;
          const lungeAllowed = this.hasGroundAhead(e, e.facing);
          const lungeSpeed =
            e.kind === 'plague_berserker'
              ? 168
              : e.kind === 'hollow_creature'
              ? 164
              : e.kind === 'iron_juggernaut'
              ? 94
              : e.kind === 'cursed_guardian'
              ? 88
              : 122;
          e.vx = e.facing * (lungeAllowed ? lungeSpeed : 32);
          if (e.kind === 'hollow_creature') e.vy = -138;
          if (isTank) {
            this.shake(0.15, 2.4);
            this.spawnCrimsonSparks(e.x + (e.facing > 0 ? e.w + 8 : -8), e.y + e.h - 4, 8);
          } else {
            this.spawnCrimsonSparks(e.x + (e.facing > 0 ? e.w + 4 : -4), e.y + e.h / 2, 5);
          }
        }
      }
    } else if (e.state === 'attack') {
      e.vx = this.approachVelocity(e.vx, e.facing * 18, 180, dt);
      e.stateTimer -= dt;
      // Active strike hitbox (melee attacks)
      if (
        !(
          (e.kind === 'forgotten_pirate' || e.kind === 'abyssal_marksman') &&
          e.attackPattern === 1
        )
      ) {
        const reach =
          e.kind === 'iron_juggernaut'
            ? 28
            : e.kind === 'cursed_guardian'
            ? 26
            : e.kind === 'plague_berserker'
            ? 23
            : 20;
        const sx = e.facing > 0 ? e.x + e.w : e.x - reach;
        if (
          this.px < sx + reach &&
          this.px + this.pw > sx &&
          this.py < e.y + e.h &&
          this.py + this.ph > e.y
        ) {
          const strikeDmg =
            e.kind === 'iron_juggernaut'
              ? 24
              : e.kind === 'cursed_guardian'
              ? 22
              : e.kind === 'plague_berserker'
              ? 17
              : 16;
          this.damagePlayer(strikeDmg, e.facing * 170);
        }
      }
      if (e.stateTimer <= 0) {
        e.state = 'recover';
        e.stateTimer =
          isTank
            ? 0.48
            : e.kind === 'plague_berserker'
            ? 0.28
            : 0.34;
        e.attackCooldown =
          e.kind === 'plague_berserker' ? eb.attackCooldown * 0.75 : eb.attackCooldown;
        e.attackPattern = 0;
      }
    } else if (e.state === 'hurt') {
      e.vx = this.approachVelocity(e.vx, 0, 520, dt);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'chase';
        e.decisionTimer = this.randomRange(0.75, 1.35);
      }
    } else if (e.state === 'recover') {
      e.vx = this.approachVelocity(e.vx, 0, friction, dt);
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = dist < aggroRange ? 'chase' : 'idle_pause';
        e.decisionTimer = this.randomRange(eb.pauseDurationMin, eb.pauseDurationMax);
      }
    }

    e.vy = Math.min(400, e.vy + GRAVITY * dt);
    e.x += e.vx * dt;
    if (e.x < e.patrolMinX) {
      e.x = e.patrolMinX;
      if (e.state === 'hurt' && Math.abs(e.vx) > 35) {
        e.vx = -e.vx * 0.45;
        this.spawnDust(e.x, e.y + e.h, 3);
      }
    } else if (e.x > e.patrolMaxX - e.w) {
      e.x = e.patrolMaxX - e.w;
      if (e.state === 'hurt' && Math.abs(e.vx) > 35) {
        e.vx = -e.vx * 0.45;
        this.spawnDust(e.x + e.w, e.y + e.h, 3);
      }
    }
    e.y += e.vy * dt;
    this.resolveEnemyGround(e);
  }

  private updateFlyingShadow(e: EnemyRuntime, dt: number, dx: number, dy: number, dist: number) {
    const eb = this.enemyBehavior;
    const isAcolyte = e.kind === 'void_acolyte';
    if (e.attackCooldown > 0) {
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
    }

    let atEdge = false;
    if (e.state === 'patrol') {
      if (e.x <= e.patrolMinX + 1) {
        e.facing = 1;
        atEdge = true;
      } else if (e.x + e.w >= e.patrolMaxX - 1) {
        e.facing = -1;
        atEdge = true;
      }
    }

    e.decisionTimer -= dt;
    if (eb.stepEnemyState && (e.state === 'idle_pause' || e.state === 'patrol' || e.state === 'chase')) {
      const step = eb.stepEnemyState(
        {
          kind: e.kind,
          state: e.state,
          dist,
          dx,
          dy,
          atPatrolEdge: atEdge,
          hasGroundAhead: true,
          decisionTimer: e.decisionTimer,
          stateTimer: e.stateTimer,
          attackCooldown: e.attackCooldown,
          attackPattern: e.attackPattern,
          facing: e.facing,
          dt,
        },
        eb
      );
      if (step) {
        if (step.nextState) e.state = step.nextState;
        if (step.nextDecisionTimer !== undefined) e.decisionTimer = step.nextDecisionTimer;
        if (step.nextStateTimer !== undefined) e.stateTimer = step.nextStateTimer;
        if (step.nextFacing) e.facing = step.nextFacing;
        if (e.state === 'windup') {
          const len = Math.max(1, Math.hypot(dx, dy));
          e.diveVx = (dx / len) * (isAcolyte ? 175 : 184);
          e.diveVy = (dy / len) * (isAcolyte ? 148 : 156);
        }
      }
    }

    if (e.state === 'idle_pause') {
      e.vx = this.approachVelocity(e.vx, 0, 180, dt);
      const bobTarget = Math.sin(this.elapsed * 3.8 + e.animTimer) * 10;
      e.vy = this.approachVelocity(e.vy, bobTarget, 120, dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    } else if (e.state === 'patrol') {
      e.vx = this.approachVelocity(e.vx, e.facing * 46, 170, dt);
      const targetY = e.baseY + Math.sin(this.elapsed * 3.1 + e.animTimer) * 14;
      e.vy = this.approachVelocity(e.vy, (targetY - e.y) * 3.2, 160, dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    } else if (e.state === 'chase') {
      e.facing = dx >= 0 ? 1 : -1;
      const desiredDist = isAcolyte ? 68 : 18;
      const desiredX =
        Math.abs(dx) > desiredDist
          ? Math.sign(dx) * 62
          : isAcolyte && Math.abs(dx) < 42
          ? -Math.sign(dx || 1) * 44
          : Math.sin(this.elapsed * 3 + e.animTimer) * 20;
      const hoverY = this.py - (isAcolyte ? 42 : 34) + Math.sin(this.elapsed * 4 + e.animTimer) * 6;
      const desiredY = Math.max(-48, Math.min(48, (hoverY - e.y) * 2.4));
      e.vx = this.approachVelocity(e.vx, desiredX, 220, dt);
      e.vy = this.approachVelocity(e.vy, desiredY, 190, dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    } else if (e.state === 'windup') {
      e.facing = dx >= 0 ? 1 : -1;
      e.vx = this.approachVelocity(e.vx, -e.facing * 12, 160, dt);
      e.vy = this.approachVelocity(e.vy, -18, 160, dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'attack';
        e.stateTimer = isAcolyte ? 0.28 : 0.36;
        this.spawnPurpleBurst(e.x + e.w / 2, e.y + e.h / 2, isAcolyte ? 10 : 7);
        if (isAcolyte) {
          [-22, 22].forEach((spreadY) => {
            this.projectiles.push({
              x: e.x + e.w / 2 - 4,
              y: e.y + e.h / 2 - 4,
              vx: e.diveVx * 1.05,
              vy: e.diveVy * 0.92 + spreadY,
              w: 9,
              h: 9,
              fromPlayer: false,
              damage: 15,
              color: '#FF6B8B',
              life: 1.5,
            });
          });
        } else {
          this.projectiles.push({
            x: e.x + e.w / 2 - 4,
            y: e.y + e.h / 2 - 4,
            vx: e.diveVx * 1.02,
            vy: e.diveVy * 1.02,
            w: 8,
            h: 8,
            fromPlayer: false,
            damage: 14,
            color: '#9A78F5',
            life: 1.4,
          });
        }
      }
    } else if (e.state === 'attack') {
      e.vx = isAcolyte ? -e.facing * 32 : e.diveVx;
      e.vy = isAcolyte ? -20 : e.diveVy;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'recover';
        e.stateTimer = 0.42;
        e.attackCooldown = eb.flyingAttackCooldown;
      }
    } else if (e.state === 'hurt') {
      e.vx = this.approachVelocity(e.vx, 0, 320, dt);
      e.vy = this.approachVelocity(e.vy, 0, 260, dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'chase';
      }
    } else if (e.state === 'recover') {
      e.vx = this.approachVelocity(e.vx, 0, 180, dt);
      e.vy = this.approachVelocity(e.vy, -38, 180, dt);
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = dist < eb.flyingAggroRange ? 'chase' : 'patrol';
        e.decisionTimer = this.randomRange(eb.patrolDurationMin, eb.patrolDurationMax);
      }
    }
  }

  private updateBoss(b: EnemyRuntime, dt: number, dx: number, dist: number) {
    if (b.hp <= b.maxHp * 0.6 && b.phase === 1) {
      b.phase = 2;
      this.shake(0.45, 6.2);
      soundEngine.playHollowFlame();
      this.spawnPurpleBurst(b.x + b.w / 2, b.y + b.h / 2, 28);
      this.shockwaves.push({
        x: b.x + b.w / 2,
        y: b.y + b.h / 2,
        maxR: 62,
        life: 0.35,
        maxLife: 0.35,
        color: '#FF2E54',
        secondary: '#F7DC88',
      });
    }

    const phaseMult = b.phase === 2 ? 1.4 : 1;
    const chaseSpeed =
      b.kind === 'admiral_veyr'
        ? 74
        : b.kind === 'tide_heart'
        ? 64
        : b.kind === 'void_warden'
        ? 66
        : b.kind === 'clock_warden'
        ? 54
        : b.kind === 'shore_warden'
        ? 56
        : 60;
    const aggroDist = b.kind === 'admiral_veyr' || b.kind === 'tide_heart' ? 84 : 70;

    if (b.state === 'patrol' || b.state === 'chase') {
      b.facing = dx >= 0 ? 1 : -1;
      b.vx = this.approachVelocity(b.vx, b.facing * chaseSpeed * phaseMult, 310, dt);
      b.stateTimer -= dt;
      if (dist < aggroDist || b.stateTimer <= 0) {
        b.attackPattern = (b.attackPattern + 1) % (b.phase === 2 ? 3 : 2);
        b.state = 'windup';
        b.stateTimer = b.phase === 2 ? 0.36 : 0.5;
      }
    } else if (b.state === 'windup') {
      b.vx = this.approachVelocity(b.vx, 0, 420, dt);
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'attack';
        if (b.kind === 'shore_warden') {
          if (b.attackPattern === 0) {
            b.stateTimer = 0.42;
            b.vx = b.facing * 155 * phaseMult;
            b.vy = -145;
            this.shake(0.22, 3.2);
            soundEngine.playHit(true);
            this.spawnPurpleBurst(b.x + b.w / 2, b.y + b.h - 6, 12);
            this.projectiles.push({
              x: b.x + (b.facing > 0 ? b.w : -12),
              y: b.y + b.h - 14,
              vx: b.facing * 155 * phaseMult,
              vy: 0,
              w: 12,
              h: 12,
              fromPlayer: false,
              damage: 15,
              color: '#9A78F5',
              life: 2.0,
            });
          } else if (b.attackPattern === 1) {
            b.stateTimer = 0.38;
            b.vx = b.facing * 205 * phaseMult;
            soundEngine.playSword(3);
            this.spawnCrimsonSparks(b.x + (b.facing > 0 ? b.w : 0), b.y + b.h / 2, 10);
          } else {
            b.stateTimer = 0.36;
            soundEngine.playHollowFlame();
            [0, -45, -90].forEach((vyOffset, idx) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + b.h - 22,
                vx: b.facing * (145 + idx * 24),
                vy: vyOffset,
                w: 11,
                h: 11,
                fromPlayer: false,
                damage: 14,
                color: idx === 1 ? '#FF6B8B' : '#5BA39E',
                life: 2.0,
              });
            });
          }
        } else if (b.kind === 'clock_warden') {
          if (b.attackPattern === 0) {
            // Pendulum Slam + twin brass gears
            b.stateTimer = 0.4;
            this.shake(0.26, 3.6);
            soundEngine.playHit(true);
            this.spawnGoldSparks(b.x + b.w / 2, b.y + b.h - 8, 12);
            [-1, 1].forEach((dir) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + b.h - 14,
                vx: dir * 155 * phaseMult,
                vy: 0,
                w: 13,
                h: 13,
                fromPlayer: false,
                damage: 17,
                color: '#F7DC88',
                life: 2.1,
              });
            });
          } else if (b.attackPattern === 1) {
            // Heavy Automaton Charge
            b.stateTimer = 0.44;
            b.vx = b.facing * 195 * phaseMult;
            soundEngine.playSword(3);
          } else {
            // Phase 2 Rising Clockwork Arc
            b.stateTimer = 0.38;
            b.vy = -170;
            b.vx = b.facing * 135 * phaseMult;
            soundEngine.playHollowFlame();
            [-55, 0, 55].forEach((vyOff) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + b.h / 2,
                vx: b.facing * 168 * phaseMult,
                vy: vyOff,
                w: 10,
                h: 10,
                fromPlayer: false,
                damage: 16,
                color: '#F0CF7B',
                life: 1.9,
              });
            });
          }
        } else if (b.kind === 'admiral_veyr') {
          if (b.attackPattern === 0) {
            // Crimson Flintlock Volley
            b.stateTimer = 0.34;
            soundEngine.playHollowFlame();
            this.spawnCrimsonSparks(b.x + (b.facing > 0 ? b.w : 0), b.y + 18, 10);
            [0, -28].forEach((vyOff, idx) => {
              this.projectiles.push({
                x: b.x + (b.facing > 0 ? b.w : -10),
                y: b.y + 18,
                vx: b.facing * (210 + idx * 20) * phaseMult,
                vy: vyOff,
                w: 10,
                h: 6,
                fromPlayer: false,
                damage: 18,
                color: '#FF6B8B',
                life: 1.9,
              });
            });
          } else if (b.attackPattern === 1) {
            // Blistering Sabre Blitz
            b.stateTimer = 0.36;
            b.vx = b.facing * 245 * phaseMult;
            soundEngine.playSword(3);
          } else {
            // Phase 2 Royal Traitor Crossfire
            b.stateTimer = 0.4;
            b.vx = -b.facing * 135;
            b.vy = -125;
            soundEngine.playHollowFlame();
            [-1, 1].forEach((dir) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + b.h - 18,
                vx: dir * 195 * phaseMult,
                vy: -12,
                w: 12,
                h: 8,
                fromPlayer: false,
                damage: 18,
                color: '#C7385B',
                life: 2.1,
              });
            });
          }
        } else if (b.kind === 'void_warden') {
          if (b.attackPattern === 0) {
            // Void Surge Dash + Shadow Orb
            b.stateTimer = 0.4;
            b.vx = b.facing * 210 * phaseMult;
            soundEngine.playHollowFlame();
            this.spawnPurpleBurst(b.x + b.w / 2, b.y + b.h / 2, 12);
            this.projectiles.push({
              x: b.x + b.w / 2,
              y: b.y + b.h - 16,
              vx: b.facing * 180 * phaseMult,
              vy: 0,
              w: 14,
              h: 14,
              fromPlayer: false,
              damage: 19,
              color: '#9A78F5',
              life: 2.2,
            });
          } else if (b.attackPattern === 1) {
            // Radial Void Bolts
            b.stateTimer = 0.38;
            soundEngine.playHollowFlame();
            [-55, 0].forEach((vyOff) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + 18,
                vx: b.facing * 175 * phaseMult,
                vy: vyOff,
                w: 12,
                h: 12,
                fromPlayer: false,
                damage: 18,
                color: '#D6C4FF',
                life: 2.1,
              });
            });
          } else {
            // Phase 2 Twin Abyssal Nova
            b.stateTimer = 0.42;
            this.shake(0.28, 3.8);
            soundEngine.playHit(true);
            [-1, 1].forEach((dir) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + b.h - 18,
                vx: dir * 195 * phaseMult,
                vy: 0,
                w: 14,
                h: 14,
                fromPlayer: false,
                damage: 20,
                color: '#9A78F5',
                life: 2.3,
              });
            });
          }
        } else if (b.kind === 'tide_heart') {
          if (b.attackPattern === 0) {
            // Abyssal Tidal Shockwaves
            b.stateTimer = 0.42;
            this.shake(0.3, 4);
            soundEngine.playHit(true);
            this.spawnPurpleBurst(b.x + b.w / 2, b.y + b.h - 10, 16);
            [-1, 1].forEach((dir) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + b.h - 16,
                vx: dir * 185 * phaseMult,
                vy: 0,
                w: 16,
                h: 14,
                fromPlayer: false,
                damage: 22,
                color: '#5BA39E',
                life: 2.4,
              });
            });
          } else if (b.attackPattern === 1) {
            // Leviathan Abyssal Leap-Charge
            b.stateTimer = 0.44;
            b.vx = b.facing * 225 * phaseMult;
            b.vy = -155;
            soundEngine.playSword(3);
            this.spawnCrimsonSparks(b.x + b.w / 2, b.y + b.h / 2, 12);
          } else {
            // Phase 2 Eternal Seal Storm (4-way storm orbs)
            b.stateTimer = 0.42;
            soundEngine.playHollowFlame();
            [-70, -24, 0].forEach((vyOff, idx) => {
              this.projectiles.push({
                x: b.x + b.w / 2,
                y: b.y + 18,
                vx: b.facing * (165 + idx * 26) * phaseMult,
                vy: vyOff,
                w: 13,
                h: 13,
                fromPlayer: false,
                damage: 20,
                color: idx === 1 ? '#FF6B8B' : '#A3F0E7',
                life: 2.2,
              });
            });
            this.projectiles.push({
              x: b.x + b.w / 2,
              y: b.y + b.h - 16,
              vx: -b.facing * 175 * phaseMult,
              vy: 0,
              w: 14,
              h: 14,
              fromPlayer: false,
              damage: 20,
              color: '#9A78F5',
              life: 2.2,
            });
          }
        } else if (b.attackPattern === 0) {
          // Drowned Captain: Anchor Slam + Ground Tide Wave
          b.stateTimer = 0.35;
          this.shake(0.25, 3.5);
          soundEngine.playHit(true);
          this.spawnCrimsonSparks(b.x + b.w / 2, b.y + b.h, 14);
          this.projectiles.push({
            x: b.x + (b.facing > 0 ? b.w : -12),
            y: b.y + b.h - 14,
            vx: b.facing * 165 * phaseMult,
            vy: 0,
            w: 14,
            h: 12,
            fromPlayer: false,
            damage: 18,
            color: '#5BA39E',
            life: 2.2,
          });
        } else if (b.attackPattern === 1) {
          // Spectral Dash Slash
          b.stateTimer = 0.42;
          b.vx = b.facing * 205 * phaseMult;
          soundEngine.playSword(3);
        } else {
          // Phase 2 Twin Tide Barrage
          b.stateTimer = 0.35;
          soundEngine.playHollowFlame();
          [-1, 1].forEach((dir) => {
            this.projectiles.push({
              x: b.x + b.w / 2,
              y: b.y + b.h - 18,
              vx: dir * 185,
              vy: 0,
              w: 14,
              h: 14,
              fromPlayer: false,
              damage: 16,
              color: '#C7385B',
              life: 2.4,
            });
          });
        }
      }
    } else if (b.state === 'attack') {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'recover';
        b.stateTimer = b.phase === 2 ? 0.38 : 0.56;
      }
    } else if (b.state === 'recover') {
      b.vx = this.approachVelocity(b.vx, 0, 390, dt);
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'chase';
        b.stateTimer = b.phase === 2 ? 1.0 : 1.25;
      }
    }

    b.vy = Math.min(400, b.vy + GRAVITY * dt);
    b.x += b.vx * dt;
    b.x = Math.max(b.patrolMinX, Math.min(b.patrolMaxX - b.w, b.x));
    b.y += b.vy * dt;
    this.resolveEnemyGround(b);
  }

  private resolveEnemyGround(e: EnemyRuntime) {
    const prevFoot = e.y + e.h;
    for (const p of this.level.platforms) {
      if (
        e.x + e.w > p.x &&
        e.x < p.x + p.w &&
        prevFoot >= p.y &&
        e.y + e.h <= p.y + 18 &&
        e.vy >= 0
      ) {
        e.y = p.y - e.h;
        e.vy = 0;
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (const pr of this.projectiles) {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      if (Math.random() < 0.45) {
        this.particles.push({
          x: pr.x + pr.w / 2,
          y: pr.y + pr.h / 2,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20,
          size: 2,
          color: pr.color,
          life: 0.22,
          maxLife: 0.22,
          gravity: 0,
        });
      }

      if (pr.fromPlayer) {
        for (const e of this.enemies) {
          if (e.state === 'dead') continue;
          if (pr.x < e.x + e.w && pr.x + pr.w > e.x && pr.y < e.y + e.h && pr.y + pr.h > e.y) {
            this.hitEnemy(e, pr.damage, pr.vx >= 0 ? 110 : -110, true);
            pr.life = 0;
            break;
          }
        }
        if (pr.life > 0) {
          for (const brk of this.breakables) {
            if (brk.broken) continue;
            if (pr.x < brk.x + brk.w && pr.x + pr.w > brk.x && pr.y < brk.y + brk.h && pr.y + pr.h > brk.y) {
              this.damageBreakable(brk, 'sword_heavy', 220);
              pr.life = 0;
              break;
            }
          }
        }
      } else {
        if (
          pr.x < this.px + this.pw &&
          pr.x + pr.w > this.px &&
          pr.y < this.py + this.ph &&
          pr.y + pr.h > this.py
        ) {
          if (this.parryTimer > 0) {
            pr.fromPlayer = true;
            pr.vx = -pr.vx * 1.45;
            pr.vy = -6;
            pr.damage = this.devCheats.oneHitKill ? 9999 : Math.max(28, pr.damage * 2);
            pr.color = '#A3F0E7';
            pr.life = 1.5;
            this.handleSuccessfulParry(pr.vx >= 0 ? -1 : 1);
          } else {
            this.damagePlayer(pr.damage, pr.vx >= 0 ? 140 : -140);
            pr.life = 0;
          }
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0);
  }

  private updateCollectiblesAndTriggers(dt: number) {
    void dt;
    // Coins
    this.level.coins.forEach((c, idx) => {
      if (this.collectedCoins.has(idx)) return;
      if (
        this.px < c.x + 10 &&
        this.px + this.pw > c.x &&
        this.py < c.y + 10 &&
        this.py + this.ph > c.y
      ) {
        this.collectedCoins.add(idx);
        this.saveData.coins += 1;
        soundEngine.playCoin();
        this.spawnGoldSparks(c.x + 5, c.y + 5, 6);
        this.callbacks.onSaveUpdate({ ...this.saveData });
      }
    });

    // Checkpoints
    for (const cp of this.level.checkpoints) {
      if (this.activeCheckpointId === cp.id) continue;
      if (Math.abs(this.px + this.pw / 2 - (cp.x + 7)) < 20 && Math.abs(this.py + this.ph - (cp.y + 24)) < 26) {
        this.activeCheckpointId = cp.id;
        this.spawnX = cp.x;
        this.spawnY = cp.y - 4;
        this.hp = Math.min(this.maxHp, this.hp + 20);
        this.saveData.lastCheckpoint = { levelIndex: this.level.index, x: this.spawnX, y: this.spawnY };
        this.callbacks.onSaveUpdate({ ...this.saveData });
        soundEngine.playCheckpoint();
        this.spawnPurpleBurst(cp.x + 7, cp.y + 6, 12);
        this.checkpointNoticeTimer = 2.6;
        this.checkpointMessageAr = 'تم تفعيل نقطة الحفظ واستعادة جزء من القوة';
        this.checkpointMessageEn = 'Checkpoint Ignited · Vitality Restored';
      }
    }

    // Story Triggers
    for (const tr of this.level.triggers) {
      if (this.triggeredEvents.has(tr.id)) continue;
      if (this.px >= tr.x) {
        this.triggeredEvents.add(tr.id);
        if (tr.nonBlocking && tr.lines.length > 0) {
          this.spawnPurpleBurst(this.px + this.pw / 2, this.py + this.ph / 2, 14);
          soundEngine.playCheckpoint();
          this.checkpointNoticeTimer = 4.2;
          this.checkpointMessageAr = tr.lines[0].textAr;
          this.checkpointMessageEn = tr.lines[0].textEn;
          this.callbacks.onStoryToast?.(tr.lines);
          this.pushHud();
        } else {
          this.triggerDialogue(tr.lines);
        }
      }
    }
  }

  private tryInteract() {
    // Chests
    for (const ch of this.level.chests) {
      if (this.openedChests.has(ch.id)) continue;
      if (Math.hypot(this.px - ch.x, this.py - ch.y) < 34) {
        this.openedChests.add(ch.id);
        this.saveData.coins += ch.coins;
        if (ch.heal) {
          this.hp = Math.min(this.maxHp, this.hp + ch.heal);
        }
        if (ch.itemId && !this.saveData.inventory.includes(ch.itemId)) {
          this.saveData.inventory.push(ch.itemId);
          if (ch.itemId === 'tide_crest') {
            this.saveData.doubleJumpUnlocked = true;
            this.canDoubleJump = true;
          }
          const item = ITEMS_CATALOG[ch.itemId];
          if (item) {
            this.triggerDialogue([
              {
                id: `item_${item.id}`,
                speakerId: 'narrator',
                speakerAr: item.nameAr,
                speakerEn: item.nameEn,
                textAr: item.descAr,
                textEn: item.descEn,
                mood: 'memory',
              },
            ]);
          }
        }
        soundEngine.playCheckpoint();
        this.spawnGoldSparks(ch.x + 9, ch.y + 4, 14);
        this.callbacks.onSaveUpdate({ ...this.saveData });
        return;
      }
    }

    // Lore Tablets
    for (const lr of this.level.lore) {
      if (Math.hypot(this.px - lr.x, this.py - lr.y) < 34) {
        if (!this.saveData.discoveredLore.includes(lr.loreKey)) {
          this.saveData.discoveredLore.push(lr.loreKey);
          this.callbacks.onSaveUpdate({ ...this.saveData });
        }
        const entry = LORE_ENTRIES[lr.loreKey];
        if (entry) {
          soundEngine.playUiClick();
          this.triggerDialogue([
            {
              id: `lore_${lr.loreKey}`,
              speakerId: 'edric',
              speakerAr: entry.titleAr,
              speakerEn: entry.titleEn,
              textAr: entry.bodyAr,
              textEn: entry.bodyEn,
              mood: 'memory',
            },
          ]);
        }
        return;
      }
    }

    // Mira / Exit on Stage 1
    if (this.level.miraPos && Math.hypot(this.px - this.level.miraPos.x, this.py - this.level.miraPos.y) < 42) {
      soundEngine.setMusicMood('memory');
      const miraScene = this.getVictoryCutscene(this.level);
      const onFinishMira = () => {
        if (!this.saveData.completedLevels.includes(0)) {
          this.saveData.completedLevels.push(0);
        }
        this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, 1);
        this.saveData.lastCheckpoint = undefined;
        this.callbacks.onSaveUpdate({ ...this.saveData });
        this.startLevel(1, false);
      };
      if (miraScene) {
        this.triggerCutscene(miraScene, onFinishMira, this.level.miraPos.x);
      } else {
        this.triggerDialogue(this.level.victoryDialogue, onFinishMira);
      }
    } else if (this.level.exitPos && Math.hypot(this.px - this.level.exitPos.x, this.py - this.level.exitPos.y) < 40) {
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, 1);
      this.saveData.lastCheckpoint = undefined;
      this.callbacks.onSaveUpdate({ ...this.saveData });
      this.startLevel(1, false);
    }
  }

  private updateMovingPlatforms(dt: number) {
    for (const mp of this.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;
      mp.t += dt * mp.speed;
      const u = 0.5 - 0.5 * Math.cos(mp.t);
      mp.x = mp.minX + (mp.maxX - mp.minX) * u;
      mp.y = mp.minY + (mp.maxY - mp.minY) * u;
      mp.dx = mp.x - prevX;
      mp.dy = mp.y - prevY;
    }
  }

  private updateBreakables(dt: number) {
    for (const brk of this.breakables) {
      if (brk.shakeTimer > 0) {
        brk.shakeTimer = Math.max(0, brk.shakeTimer - dt);
      }
    }
  }

  private damageBreakable(
    brk: BreakableRuntime,
    impactSource: BreakableImpactContext['impactSource'],
    impactSpeed: number
  ): boolean {
    if (brk.broken) return true;
    const res = this.breakableBehavior.evaluateImpact({
      propId: brk.id,
      kind: brk.kind,
      hp: brk.hp,
      maxHp: brk.maxHp,
      impactSource,
      impactSpeed,
      comboStep: this.comboStep,
    });
    if (res.damage <= 0 && !res.shouldBreak) return false;

    brk.hp = Math.max(0, brk.hp - res.damage);
    brk.shakeTimer = 0.16;
    if (res.shakeIntensity) {
      this.shake(0.11, res.shakeIntensity);
    }

    const cx = brk.x + brk.w / 2;
    const cy = brk.y + brk.h / 2;

    if (res.bouncePlayer && !this.grounded && this.pogoBounceCooldown <= 0) {
      this.triggerPogoBounce(this.px + this.pw / 2, brk.y);
    }

    if (brk.hp <= 0 || res.shouldBreak) {
      brk.broken = true;
      const brokenCount = (this.saveData.totalCratesBroken ?? 0) + 1;
      this.saveData = {
        ...this.saveData,
        totalCratesBroken: brokenCount,
      };
      this.callbacks.onSaveUpdate({ ...this.saveData });
      if (brokenCount >= 15) {
        this.unlockAchievement('crate_smasher');
      }
      soundEngine.playHit(true);
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.028);
      this.shake(0.18, Math.max(res.shakeIntensity ?? 2.8, 3.0));
      this.emitWeaponImpact(cx, cy, 'crate_break', this.facing, brk.kind);

      // Wood & cursed shards burst
      const shardCount = brk.kind === 'fragile_plank' ? 12 : 16;
      for (let i = 0; i < shardCount; i++) {
        const ang = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.4;
        const spd = 45 + Math.random() * 110;
        const color =
          brk.kind === 'cursed_barrel'
            ? i % 3 === 0
              ? '#9A78F5'
              : i % 3 === 1
              ? '#C7385B'
              : '#6B4E35'
            : i % 3 === 0
            ? '#A87D56'
            : i % 3 === 1
            ? '#6B4E35'
            : '#3D2B22';
        this.particles.push({
          x: cx + (Math.random() - 0.5) * brk.w * 0.6,
          y: cy + (Math.random() - 0.5) * brk.h * 0.5,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          size: i % 2 === 0 ? 3 : 2,
          color,
          life: 0.36 + Math.random() * 0.24,
          maxLife: 0.6,
          gravity: 260,
          drag: 1.6,
          kind: 'shard',
        });
      }

      if (brk.kind === 'cursed_barrel') {
        this.spawnPurpleBurst(cx, cy, 14);
        this.shockwaves.push({
          x: cx,
          y: cy,
          maxR: 48,
          life: 0.24,
          maxLife: 0.24,
          color: '#9A78F5',
          secondary: '#FF6B8B',
        });
        const blastDmg = this.devCheats.oneHitKill ? 9999 : 26 + this.getUpgrades().flameLevel * 5;
        for (const e of this.enemies) {
          if (e.state === 'dead') continue;
          const ecx = e.x + e.w / 2;
          const ecy = e.y + e.h / 2;
          if (Math.hypot(ecx - cx, ecy - cy) <= 58) {
            this.hitEnemy(e, blastDmg, ecx >= cx ? 135 : -135, true);
          }
        }
      }

      if (brk.coins && brk.coins > 0) {
        this.saveData.coins += brk.coins;
        soundEngine.playCoin();
        this.spawnGoldSparks(cx, cy, 8);
        this.floatingTexts.push({
          x: cx,
          y: brk.y - 4,
          vy: -26,
          text: `+${brk.coins}`,
          color: '#F7DC88',
          life: 0.65,
        });
        this.callbacks.onSaveUpdate({ ...this.saveData });
      }
      if (brk.heal && brk.heal > 0) {
        this.soulOrbs.push({
          x: cx,
          y: cy - 4,
          vy: -85,
          heal: brk.heal,
          life: 10,
        });
      }
      return true;
    } else {
      soundEngine.playHit(false);
      this.spawnDust(cx, cy, 4);
      this.emitWeaponImpact(cx, cy, 'crate_hit', this.facing, brk.kind);
      return false;
    }
  }

  private isSolidRectClear(x: number, y: number, w: number, h: number): boolean {
    for (const p of this.level.platforms) {
      if (p.kind === 'oneway') continue;
      if (x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y) {
        return false;
      }
    }
    for (const brk of this.breakables) {
      if (brk.broken || brk.kind === 'fragile_plank') continue;
      if (x < brk.x + brk.w && x + w > brk.x && y < brk.y + brk.h && y + h > brk.y) {
        return false;
      }
    }
    return true;
  }

  private resolveHorizontalCollisions() {
    for (const p of this.level.platforms) {
      if (p.kind === 'oneway') continue;
      if (
        this.px < p.x + p.w &&
        this.px + this.pw > p.x &&
        this.py < p.y + p.h &&
        this.py + this.ph > p.y
      ) {
        const footOverlap = this.py + this.ph - p.y;
        if (footOverlap > 0 && footOverlap <= 4 && this.pvy >= -40) {
          const steppedY = p.y - this.ph;
          if (this.isSolidRectClear(this.px, steppedY, this.pw, this.ph)) {
            this.py = steppedY;
            this.pvy = Math.max(0, this.pvy);
            this.grounded = true;
            continue;
          }
        }

        const overlapLeft = this.px + this.pw - p.x;
        const overlapRight = p.x + p.w - this.px;
        if (this.pvx > 0 || (this.pvx === 0 && overlapLeft <= overlapRight)) {
          this.px = p.x - this.pw;
          if (this.pvx > 0) this.pvx = 0;
        } else {
          this.px = p.x + p.w;
          if (this.pvx < 0) this.pvx = 0;
        }
      }
    }

    // Collide horizontally with intact solid crates / cursed barrels (or smash right through while Shadow Dashing!)
    for (const brk of this.breakables) {
      if (brk.broken || brk.kind === 'fragile_plank') continue;
      if (
        this.px < brk.x + brk.w &&
        this.px + this.pw > brk.x &&
        this.py < brk.y + brk.h &&
        this.py + this.ph > brk.y
      ) {
        if (this.dashTimer > 0 || this.shadowFormActive > 0) {
          const broke = this.damageBreakable(
            brk,
            'dash_ram',
            Math.max(240, Math.abs(this.pvx))
          );
          if (broke) continue;
        }
        const overlapLeft = this.px + this.pw - brk.x;
        const overlapRight = brk.x + brk.w - this.px;
        if (this.pvx > 0 || (this.pvx === 0 && overlapLeft <= overlapRight)) {
          this.px = brk.x - this.pw;
          if (this.pvx > 0) this.pvx = 0;
        } else {
          this.px = brk.x + brk.w;
          if (this.pvx < 0) this.pvx = 0;
        }
      }
    }
  }

  private resolveVerticalCollisions(prevBottom: number, prevTop: number, preLandVy = 0, dt = 0.016) {
    this.grounded = false;
    this.ridingPlatformIdx = null;

    for (const p of this.level.platforms) {
      if (this.px + this.pw <= p.x || this.px >= p.x + p.w) continue;

      if (p.kind === 'oneway') {
        if (
          this.dropThroughTimer <= 0 &&
          !this.climbing &&
          this.pvy >= 0 &&
          prevBottom <= p.y + 5 &&
          this.py + this.ph >= p.y
        ) {
          this.py = p.y - this.ph;
          this.pvy = 0;
          this.grounded = true;
        }
      } else {
        if (
          this.pvy >= 0 &&
          prevBottom <= p.y + 6 &&
          this.py + this.ph >= p.y &&
          this.py < p.y + p.h
        ) {
          this.py = p.y - this.ph;
          this.pvy = 0;
          this.grounded = true;
        } else if (
          this.pvy < 0 &&
          prevTop >= p.y + p.h - 6 &&
          this.py <= p.y + p.h &&
          this.py + this.ph > p.y
        ) {
          const clipLeft = this.px + this.pw - p.x;
          const clipRight = p.x + p.w - this.px;
          if (clipLeft > 0 && clipLeft <= 4 && this.isSolidRectClear(p.x - this.pw, this.py, this.pw, this.ph)) {
            this.px = p.x - this.pw;
          } else if (clipRight > 0 && clipRight <= 4 && this.isSolidRectClear(p.x + p.w, this.py, this.pw, this.ph)) {
            this.px = p.x + p.w;
          } else {
            this.py = p.y + p.h;
            this.pvy = 0;
          }
        }
      }
    }

    // Moving Platforms (one-way deck carry)
    this.movingPlatforms.forEach((mp, idx) => {
      if (this.px + this.pw <= mp.x || this.px >= mp.x + mp.w) return;
      if (
        this.dropThroughTimer <= 0 &&
        !this.climbing &&
        this.pvy >= 0 &&
        prevBottom <= mp.y + 8 &&
        this.py + this.ph >= mp.y
      ) {
        this.py = mp.y - this.ph;
        this.pvy = 0;
        this.grounded = true;
        this.ridingPlatformIdx = idx;
      }
    });

    // Intact Breakable Crates, Barrels & Fragile Planks
    for (const brk of this.breakables) {
      if (brk.broken) continue;
      if (this.px + this.pw <= brk.x || this.px >= brk.x + brk.w) continue;

      if (brk.kind === 'fragile_plank') {
        if (
          this.dropThroughTimer <= 0 &&
          !this.climbing &&
          this.pvy >= 0 &&
          prevBottom <= brk.y + 6 &&
          this.py + this.ph >= brk.y
        ) {
          if (this.divingSlam) {
            this.damageBreakable(brk, 'dive_slam', preLandVy);
            continue;
          }
          if (!this.wasGrounded && preLandVy >= 235) {
            const broke = this.damageBreakable(brk, 'heavy_fall', preLandVy);
            if (broke) continue;
          }
          this.py = brk.y - this.ph;
          this.pvy = 0;
          this.grounded = true;
          brk.stepLoadTimer += dt;
          if (brk.stepLoadTimer >= 0.28) {
            brk.stepLoadTimer = 0;
            this.damageBreakable(brk, 'step_load', 90);
          }
        }
      } else {
        if (
          this.pvy >= 0 &&
          prevBottom <= brk.y + 7 &&
          this.py + this.ph >= brk.y &&
          this.py < brk.y + brk.h
        ) {
          if (this.divingSlam) {
            this.damageBreakable(brk, 'dive_slam', preLandVy);
            continue;
          }
          if (!this.wasGrounded && preLandVy >= 235) {
            const broke = this.damageBreakable(brk, 'heavy_fall', preLandVy);
            if (broke) continue;
          }
          this.py = brk.y - this.ph;
          this.pvy = 0;
          this.grounded = true;
        } else if (
          this.pvy < 0 &&
          prevTop >= brk.y + brk.h - 6 &&
          this.py <= brk.y + brk.h &&
          this.py + this.ph > brk.y
        ) {
          this.py = brk.y + brk.h;
          this.pvy = 0;
          this.damageBreakable(brk, 'heavy_fall', 250);
        }
      }
    }
  }

  private isOnOneWayPlatform(): boolean {
    return (
      this.level.platforms.some(
        (p) =>
          p.kind === 'oneway' &&
          this.px + this.pw > p.x &&
          this.px < p.x + p.w &&
          Math.abs(this.py + this.ph - p.y) <= 4
      ) ||
      this.movingPlatforms.some(
        (mp) =>
          this.px + this.pw > mp.x &&
          this.px < mp.x + mp.w &&
          Math.abs(this.py + this.ph - mp.y) <= 4
      ) ||
      this.breakables.some(
        (b) =>
          !b.broken &&
          b.kind === 'fragile_plank' &&
          this.px + this.pw > b.x &&
          this.px < b.x + b.w &&
          Math.abs(this.py + this.ph - b.y) <= 4
      )
    );
  }

  private findOverlappingLadder() {
    const cx = this.px + this.pw / 2;
    const cy = this.py + this.ph / 2;
    return this.level.ladders.find(
      (l) => cx >= l.x - 4 && cx <= l.x + 20 && cy >= l.y - 6 && cy <= l.y + l.h + 4
    );
  }

  private isNearLadder() {
    return Boolean(this.findOverlappingLadder());
  }

  private shake(dur: number, intensity: number) {
    if (this.settings.screenShake === false) return;
    if (dur >= this.shakeTimer) {
      this.shakeTimer = dur;
      this.shakeDuration = Math.max(0.01, dur);
    }
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private recordEnemyEncounter(kind: EnemyKind) {
    const list = this.saveData.encounteredEnemies ?? [];
    if (list.includes(kind)) return;
    const nextList = [...list, kind];
    this.saveData = {
      ...this.saveData,
      encounteredEnemies: nextList,
    };
    this.callbacks.onSaveUpdate({ ...this.saveData });
    if (nextList.length >= 8) {
      this.unlockAchievement('beast_scholar');
    }
  }

  private recordEnemyKill(kind: EnemyKind) {
    const list = this.saveData.encounteredEnemies ?? [];
    const nextList = list.includes(kind) ? list : [...list, kind];
    const kills = { ...(this.saveData.bestiaryKills ?? {}) };
    kills[kind] = (kills[kind] ?? 0) + 1;
    this.saveData = {
      ...this.saveData,
      encounteredEnemies: nextList,
      bestiaryKills: kills,
    };
    this.callbacks.onSaveUpdate({ ...this.saveData });
    this.unlockAchievement('first_blood');
    const slainBosses = Object.keys(kills).filter(
      (k) => this.isBossKind(k as EnemyKind) && (kills[k as EnemyKind] ?? 0) > 0
    );
    if (slainBosses.length >= 3) {
      this.unlockAchievement('boss_slayer');
    }
    if (nextList.length >= 8) {
      this.unlockAchievement('beast_scholar');
    }
  }

  private spawnDust(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 45,
        vy: -Math.random() * 30,
        size: 2,
        color: '#A7A2B5',
        life: 0.3,
        maxLife: 0.3,
        gravity: 40,
      });
    }
  }

  private spawnCrimsonSparks(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 140,
        vy: (Math.random() - 0.7) * 120,
        size: Math.random() > 0.4 ? 2 : 3,
        color: Math.random() > 0.35 ? '#C7385B' : '#EAE6F3',
        life: 0.32 + Math.random() * 0.2,
        maxLife: 0.5,
        gravity: 220,
        drag: 2.5,
        kind: 'spark',
      });
    }
  }

  private spawnSwordClash(x: number, y: number, heavy: boolean, isClash: boolean) {
    const count = isClash ? 14 : heavy ? 10 : 6;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
      const spd = (isClash ? 95 : 65) + Math.random() * (heavy ? 110 : 65);
      const roll = Math.random();
      const color =
        roll < 0.35
          ? '#FFFFFF'
          : roll < 0.7
          ? isClash
            ? '#F7DC88'
            : '#EBE7F5'
          : '#FF6B8B';
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: roll < 0.4 ? 2 : 1,
        color,
        life: 0.16 + Math.random() * 0.14,
        maxLife: 0.3,
        gravity: 160,
        drag: 4.5,
        kind: 'spark',
      });
    }
    if (isClash) {
      // Bright central metallic flash puff
      this.particles.push({
        x: x - 3,
        y: y - 3,
        vx: 0,
        vy: 0,
        size: 6,
        color: '#FFF7EB',
        life: 0.08,
        maxLife: 0.08,
        gravity: 0,
        alpha: 0.85,
      });
    }
  }

  private spawnEnemyDefeatBurst(enemy: EnemyRuntime) {
    const cx = enemy.x + enemy.w / 2;
    const cy = enemy.y + enemy.h / 2;
    const isBoss = this.isBossKind(enemy.kind);
    const isLarge = enemy.kind === 'cursed_guardian' || isBoss;
    const shardCount = isBoss ? 28 : isLarge ? 18 : 12;
    const wispCount = isBoss ? 20 : isLarge ? 14 : 9;

    // Flying cursed armor/bone shards
    for (let i = 0; i < shardCount; i++) {
      const ang = (Math.PI * 2 * i) / shardCount + Math.random() * 0.4;
      const spd = 45 + Math.random() * (isLarge ? 130 : 95);
      const roll = Math.random();
      const color =
        isBoss
          ? roll < 0.45
            ? '#5BA39E'
            : roll < 0.8
            ? '#F7DC88'
            : '#C7385B'
          : roll < 0.4
          ? '#E3DCEB'
          : roll < 0.75
          ? '#9A78F5'
          : '#C7385B';
      this.particles.push({
        x: cx + (Math.random() - 0.5) * (enemy.w * 0.4),
        y: cy + (Math.random() - 0.5) * (enemy.h * 0.4),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: roll > 0.55 ? 3 : 2,
        color,
        life: 0.42 + Math.random() * 0.28,
        maxLife: 0.7,
        gravity: 240,
        drag: 1.8,
        kind: 'shard',
      });
    }

    // Rising spectral soul wisps
    for (let i = 0; i < wispCount; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * enemy.w * 0.7,
        y: cy + (Math.random() - 0.3) * enemy.h * 0.5,
        vx: (Math.random() - 0.5) * 32,
        vy: -28 - Math.random() * 52,
        size: Math.random() > 0.45 ? 3 : 2,
        color:
          enemy.kind === 'drowned_captain'
            ? Math.random() > 0.4
              ? '#A3F0E7'
              : '#9A78F5'
            : Math.random() > 0.4
            ? '#D6C4FF'
            : '#8D6CE8',
        life: 0.48 + Math.random() * 0.32,
        maxLife: 0.8,
        gravity: -28,
        drag: 1.4,
        kind: 'wisp',
      });
    }

    // Dark dissipating smoke puffs
    for (let i = 0; i < (isLarge ? 8 : 5); i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * enemy.w * 0.6,
        y: cy + (Math.random() - 0.5) * enemy.h * 0.5,
        vx: (Math.random() - 0.5) * 26,
        vy: -12 - Math.random() * 22,
        size: isLarge ? 5 : 4,
        color: '#29203D',
        life: 0.38 + Math.random() * 0.22,
        maxLife: 0.6,
        gravity: -10,
        drag: 2.2,
        kind: 'smoke',
        alpha: 0.65,
      });
    }
  }

  private spawnRookOminousAura() {
    if (this.animState === 'death') return;
    const inShadow = this.shadowFormActive > 0;
    const count = inShadow ? 3 : this.hollowFlameActive > 0 ? 2 : 1;
    const maxWisp = this.settings.graphics === 'low' ? 1 : count;
    for (let i = 0; i < maxWisp; i++) {
      const side = (Math.random() - 0.5) * (this.pw + (inShadow ? 10 : 4));
      const isCrimson = Math.random() < 0.28;
      this.particles.push({
        x: this.px + this.pw / 2 + side,
        y: this.py + (inShadow ? 2 : 5) + Math.random() * (this.ph - 6),
        vx: this.pvx * 0.12 + (Math.random() - 0.5) * (inShadow ? 28 : 14),
        vy: -14 - Math.random() * (inShadow ? 28 : 18),
        size: inShadow ? (Math.random() > 0.45 ? 3 : 2) : Math.random() > 0.7 ? 2 : 1,
        color: inShadow
          ? isCrimson
            ? '#493477'
            : Math.random() > 0.45
            ? '#09080D'
            : '#8D6CE8'
          : this.hollowFlameActive > 0
          ? isCrimson
            ? '#FF6B8B'
            : '#D6C4FF'
          : isCrimson
          ? '#8E233E'
          : '#6E4BB8',
        life: 0.34 + Math.random() * 0.22,
        maxLife: 0.56,
        gravity: -12,
        drag: 1.5,
        kind: inShadow && Math.random() > 0.5 ? 'smoke' : 'wisp',
        alpha: inShadow ? 0.85 : this.hollowFlameActive > 0 ? 0.72 : 0.42,
      });
    }
  }

  private spawnPurpleBurst(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 30 + Math.random() * 85;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() > 0.5 ? 2 : 3,
        color: Math.random() > 0.4 ? '#8D6CE8' : '#493477',
        life: 0.4 + Math.random() * 0.25,
        maxLife: 0.65,
        gravity: -15,
      });
    }
  }

  private spawnGoldSparks(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 80,
        vy: -30 - Math.random() * 60,
        size: 2,
        color: '#F0CF7B',
        life: 0.4,
        maxLife: 0.4,
        gravity: 140,
      });
    }
  }

  private updateParticles(dt: number) {
    for (const p of this.particles) {
      if (p.drag) {
        const damp = Math.max(0, 1 - p.drag * dt);
        p.vx *= damp;
        p.vy *= damp;
      }
      if (p.kind === 'snow') {
        p.x += (p.vx + Math.sin(this.elapsed * 2.2 + p.y * 0.05) * 9) * dt;
      } else {
        p.x += p.vx * dt;
      }
      const nextY = p.y + p.vy * dt;
      if ((p.kind === 'spark' || p.kind === 'shard') && p.vy > 24) {
        let bounced = false;
        for (const plat of this.level.platforms) {
          if (p.x >= plat.x && p.x <= plat.x + plat.w && p.y <= plat.y + 3 && nextY >= plat.y) {
            p.y = plat.y - 1;
            p.vy = -p.vy * 0.44;
            p.vx *= 0.74;
            bounced = true;
            break;
          }
        }
        if (!bounced) {
          p.y = nextY;
        }
      } else {
        p.y = nextY;
      }
      p.vy += p.gravity * dt;
      p.life -= dt;
      if ((p.kind === 'snow' || p.kind === 'rain') && p.y > this.camY + VIEW_H + 10) {
        p.life = 0;
      }
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    for (const a of this.afterimages) a.life -= dt;
    this.afterimages = this.afterimages.filter((a) => a.life > 0);

    for (const s of this.slashArcs) s.life -= dt;
    this.slashArcs = this.slashArcs.filter((s) => s.life > 0);

    for (const sw of this.shockwaves) sw.life -= dt;
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);

    for (const orb of this.soulOrbs) {
      orb.life -= dt;
      orb.vy = Math.min(180, orb.vy + 260 * dt);
      orb.y += orb.vy * dt;
      for (const p of this.level.platforms) {
        if (orb.x > p.x && orb.x < p.x + p.w && orb.y + 4 >= p.y && orb.y <= p.y + 12 && orb.vy > 0) {
          orb.y = p.y - 4;
          orb.vy = -45;
        }
      }
      if (Math.hypot(orb.x - (this.px + this.pw / 2), orb.y - (this.py + this.ph / 2)) < 18) {
        this.hp = Math.min(this.maxHp, this.hp + orb.heal);
        this.saveData.coins += 3;
        soundEngine.playCoin();
        this.spawnCrimsonSparks(orb.x, orb.y, 6);
        orb.life = 0;
      }
    }
    this.soulOrbs = this.soulOrbs.filter((o) => o.life > 0);
  }

  private emitWeaponImpact(
    worldX: number,
    worldY: number,
    kind: WeaponImpactEvent['kind'],
    dir: number,
    crateKind?: WeaponImpactEvent['crateKind']
  ) {
    if (!this.callbacks.onWeaponImpact) return;
    this.callbacks.onWeaponImpact({
      nx: (worldX - this.camX) / VIEW_W,
      ny: (worldY - this.camY) / VIEW_H,
      kind,
      dir: dir >= 0 ? 1 : -1,
      comboStep: this.comboStep,
      crateKind,
    });
  }

  private updateFloatingTexts(dt: number) {
    for (const ft of this.floatingTexts) {
      ft.y += ft.vy * dt;
      ft.life -= dt;
    }
    this.floatingTexts = this.floatingTexts.filter((f) => f.life > 0);
  }

  private updateCamera(dt: number) {
    let targetX = this.px + this.pw / 2 + this.facing * 42 - VIEW_W / 2;
    if (this.cutsceneCamX !== null) {
      targetX = this.cutsceneCamX;
    } else if (this.bossLocked && this.level.bossArena) {
      const arenaCenter = (this.level.bossArena.leftWallX + this.level.bossArena.rightWallX) / 2;
      targetX = arenaCenter - VIEW_W / 2;
    }
    targetX = Math.max(0, Math.min(this.level.width - VIEW_W, targetX));
    const targetY = Math.max(0, Math.min(this.level.height - VIEW_H, this.py - VIEW_H * 0.62));

    this.camX += (targetX - this.camX) * Math.min(1, dt * (this.cutsceneCamX !== null ? 3.5 : 6.5));
    this.camY += (targetY - this.camY) * Math.min(1, dt * 5.0);
  }

  // --- RENDER ---
  private render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    const shakeDecay = this.shakeTimer > 0 ? Math.min(1, this.shakeTimer / this.shakeDuration) : 0;
    const shakeAmp = this.settings.screenShake === false ? 0 : this.shakeIntensity * shakeDecay;
    const shakeX = shakeAmp > 0.12 ? Math.round((Math.random() - 0.5) * 2 * shakeAmp) : 0;
    const shakeY = shakeAmp > 0.12 ? Math.round((Math.random() - 0.5) * 2 * shakeAmp) : 0;
    if (this.shakeTimer <= 0) this.shakeIntensity = 0;
    this.callbacks.onScreenShake?.(shakeX * 1.15, shakeY * 1.15);
    const cx = Math.round(this.camX) + shakeX;
    const cy = Math.round(this.camY) + shakeY;

    // 1. Multi-layer Broken Shore Parallax (Sky, Moon, Lighthouse, Wrecked Ships, Fog, Ocean & Spray/Magic Particles)
    this.backdrop.renderBackground(ctx, cx, this.level.theme, this.settings.graphics);

    ctx.save();
    ctx.translate(-cx, -cy);

    // 3. Environmental Storytelling Background Props (Pier Pilings, Banners, Barrels)
    for (const p of this.level.platforms) {
      if (p.x + p.w < cx - 40 || p.x > cx + VIEW_W + 40) continue;
      if (p.kind === 'oneway') {
        // Support pilings under wooden decks
        for (let pxPos = p.x + 12; pxPos < p.x + p.w - 8; pxPos += 48) {
          for (let pyPos = p.y + 8; pyPos < Math.min(this.level.height, p.y + 72); pyPos += 32) {
            ctx.drawImage(this.sprites.tiles.piling, pxPos, pyPos);
          }
        }
      } else if (p.w >= 160) {
        // Place decorative barrels & tattered Astraval banners along major decks/cliffs
        const bx = p.x + 28;
        if (bx > cx - 32 && bx < cx + VIEW_W + 32) {
          ctx.drawImage(this.sprites.tiles.barrel, bx, p.y - 16);
          ctx.drawImage(this.sprites.tiles.crate, bx + 15, p.y - 16);
        }
        const banX = p.x + Math.floor(p.w * 0.55);
        if (banX > cx - 32 && banX < cx + VIEW_W + 32) {
          const bf = Math.floor(this.elapsed * 3) % 2;
          ctx.drawImage(this.sprites.tiles.banner[bf], banX, p.y - 26);
        }
      }
    }

    // 4. Ladders
    for (const l of this.level.ladders) {
      for (let ly = l.y; ly < l.y + l.h; ly += 16) {
        ctx.drawImage(this.sprites.tiles.ladder, l.x, ly);
      }
    }

    // 5. Platforms & Textured Alternating Tiles
    for (const p of this.level.platforms) {
      if (p.x + p.w < cx - 32 || p.x > cx + VIEW_W + 32) continue;
      if (p.kind === 'oneway') {
        for (let tx = p.x; tx < p.x + p.w; tx += 16) {
          ctx.drawImage(this.sprites.tiles.platformDeck, tx, p.y);
        }
      } else {
        for (let tx = p.x; tx < p.x + p.w; tx += 16) {
          const alt = ((tx / 16) | 0) % 3 === 1;
          for (let ty = p.y; ty < p.y + p.h; ty += 16) {
            const tile =
              p.kind === 'wood'
                ? alt
                  ? this.sprites.tiles.woodPlankAlt
                  : this.sprites.tiles.woodPlank
                : ty === p.y
                ? alt
                  ? this.sprites.tiles.stoneTopAlt
                  : this.sprites.tiles.stoneTop
                : this.sprites.tiles.stoneFill;
            ctx.drawImage(tile, tx, ty);
          }
        }
      }
    }

    // 5b. Moving Platforms
    for (const mp of this.movingPlatforms) {
      if (mp.x + mp.w < cx - 32 || mp.x > cx + VIEW_W + 32) continue;
      for (let tx = mp.x; tx < mp.x + mp.w; tx += 16) {
        ctx.drawImage(this.sprites.tiles.movingDeck, Math.round(tx), Math.round(mp.y));
      }
    }

    // 5c. Interactive Breakable Crates, Cursed Barrels & Fragile Planks
    for (const brk of this.breakables) {
      if (brk.broken || brk.x + brk.w < cx - 32 || brk.x > cx + VIEW_W + 32) continue;
      const jx = brk.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 3) : 0;
      const jy = brk.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 2) : 0;
      const bx = Math.round(brk.x) + jx;
      const by = Math.round(brk.y) + jy;

      if (brk.kind === 'fragile_plank') {
        for (let tx = bx; tx < bx + brk.w; tx += 16) {
          ctx.drawImage(this.sprites.tiles.fragilePlank, tx, by);
        }
      } else if (brk.kind === 'cursed_barrel') {
        ctx.drawImage(this.sprites.tiles.cursedBarrel, bx, by);
        if (this.settings.graphics !== 'low') {
          this.drawGlow(ctx, bx + brk.w / 2, by + brk.h / 2, 16, 'rgba(154, 120, 245, 0.22)');
        }
      } else {
        ctx.drawImage(this.sprites.tiles.breakableCrate, bx, by);
      }

      // Visible fracture cracks when damaged
      if (brk.hp < brk.maxHp) {
        ctx.fillStyle = '#09080D';
        ctx.fillRect(bx + 4, by + 3, 2, 5);
        ctx.fillRect(bx + 6, by + 6, 4, 2);
        ctx.fillRect(bx + 10, by + 4, 2, 6);
      }
    }

    // 6. Hazards
    for (const h of this.level.hazards) {
      for (let hx = h.x; hx < h.x + h.w; hx += 16) {
        ctx.drawImage(this.sprites.tiles.spikes, hx, h.y);
      }
    }

    // 7. Lore Tablets, Checkpoints, Chests, Coins
    for (const lr of this.level.lore) {
      ctx.drawImage(this.sprites.tiles.tablet, lr.x, lr.y - 4);
      if (this.settings.graphics !== 'low') {
        this.drawGlow(ctx, lr.x + 9, lr.y + 8, 22, 'rgba(154, 120, 245, 0.2)');
      }
    }

    for (const cp of this.level.checkpoints) {
      const lit = this.activeCheckpointId === cp.id;
      const sprite = lit
        ? this.sprites.tiles.lanternOn[Math.floor(this.elapsed * 4) % 2]
        : this.sprites.tiles.lanternOff;
      ctx.drawImage(sprite, cp.x, cp.y - 4);
      if (lit && this.settings.graphics !== 'low') {
        this.drawGlow(ctx, cp.x + 6, cp.y + 4, 44, 'rgba(154, 120, 245, 0.34)');
      }
    }

    for (const ch of this.level.chests) {
      const open = this.openedChests.has(ch.id);
      ctx.drawImage(open ? this.sprites.tiles.chestOpen : this.sprites.tiles.chestClosed, ch.x - 2, ch.y - 2);
      if (!open && this.settings.graphics !== 'low') {
        this.drawGlow(ctx, ch.x + 9, ch.y + 6, 20, 'rgba(247, 220, 136, 0.16)');
      }
    }

    const coinFrame = Math.floor(this.elapsed * 7) % 4;
    this.level.coins.forEach((c, idx) => {
      if (!this.collectedCoins.has(idx)) {
        const bob = Math.round(Math.sin(this.elapsed * 4 + idx) * 1.5);
        ctx.drawImage(this.sprites.tiles.coin[coinFrame], c.x - 1, c.y - 1 + bob);
      }
    });

    // Mira & Stage Exit Portal
    if (this.level.miraPos) {
      const mf = Math.floor(this.elapsed * 3.5) % this.sprites.mira.length;
      ctx.drawImage(this.sprites.mira[mf], this.level.miraPos.x - 4, this.level.miraPos.y - 8);
      if (this.settings.graphics !== 'low') {
        this.drawGlow(ctx, this.level.miraPos.x + 6, this.level.miraPos.y + 18, 48, 'rgba(247, 220, 136, 0.25)');
      }
    }
    if (this.level.exitPos) {
      const pf = Math.floor(this.elapsed * 5) % 3;
      ctx.drawImage(this.sprites.tiles.portal[pf], this.level.exitPos.x - 2, this.level.exitPos.y - 4);
      if (this.settings.graphics !== 'low') {
        this.drawGlow(ctx, this.level.exitPos.x + 14, this.level.exitPos.y + 16, 36, 'rgba(154, 120, 245, 0.28)');
      }
    }

    // 8. Enemies
    for (const e of this.enemies) {
      this.renderEnemy(ctx, e);
    }

    // 9. ROOK, Dash Afterimages, Soul Orbs & Slash Arc VFX
    for (const a of this.afterimages) {
      ctx.save();
      ctx.globalAlpha = (a.life / 0.16) * 0.48;
      ctx.translate(Math.round(a.x), Math.round(a.y));
      ctx.scale(a.facing, 1);
      ctx.drawImage(a.frame, -22, 0);
      ctx.restore();
    }

    for (const orb of this.soulOrbs) {
      const pulse = 3 + Math.sin(this.elapsed * 8) * 1;
      if (this.settings.graphics !== 'low') {
        this.drawGlow(ctx, orb.x, orb.y, 14, 'rgba(199, 56, 91, 0.35)');
      }
      ctx.fillStyle = '#C7385B';
      ctx.fillRect(Math.round(orb.x - pulse / 2), Math.round(orb.y - pulse / 2), Math.round(pulse), Math.round(pulse));
      ctx.fillStyle = '#FFE49E';
      ctx.fillRect(Math.round(orb.x - 1), Math.round(orb.y - 1), 2, 2);
    }

    this.renderRook(ctx);

    for (const s of this.slashArcs) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.life / 0.14);
      ctx.translate(Math.round(s.x), Math.round(s.y));
      ctx.scale(s.facing, 1);
      const isFinisher = s.step >= 4;
      ctx.strokeStyle = s.color ?? (s.step >= 3 ? '#9A78F5' : '#FF6B8B');
      ctx.lineWidth = isFinisher ? 4 : s.step === 3 ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 10, isFinisher ? 22 : s.step === 3 ? 18 : 14, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      if (isFinisher) {
        ctx.strokeStyle = '#FF6B8B';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(2, 10, 15, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
      }
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(1, 10, isFinisher ? 20 : s.step === 3 ? 17 : 13, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();
      ctx.restore();
    }

    // Active Skill Shockwave Rings (Energy Burst / Hollow Flame / Shadow Dash)
    for (const sw of this.shockwaves) {
      const progress = 1 - Math.max(0, sw.life / sw.maxLife);
      const r = 6 + (sw.maxR - 6) * (1 - (1 - progress) * (1 - progress));
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - progress) * 0.88);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1.5, 4 * (1 - progress));
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.round(r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = sw.secondary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(Math.round(sw.x), Math.round(sw.y), Math.max(2, Math.round(r * 0.72)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Boss Arena Barrier Seal during boss fights
    if (this.bossLocked && this.level.bossArena) {
      const pulse = 0.45 + 0.3 * Math.sin(this.elapsed * 6);
      [this.level.bossArena.leftWallX, this.level.bossArena.rightWallX].forEach((wx) => {
        ctx.fillStyle = `rgba(154, 120, 245, ${pulse.toFixed(2)})`;
        ctx.fillRect(wx - 2, 0, 4, this.level.height);
        ctx.fillStyle = `rgba(255, 107, 139, ${(pulse * 0.65).toFixed(2)})`;
        ctx.fillRect(wx - 1, 0, 2, this.level.height);
      });
    }

    // 10. Projectiles & Particles
    for (const pr of this.projectiles) {
      if (this.settings.graphics !== 'low') {
        this.drawGlow(ctx, pr.x + pr.w / 2, pr.y + pr.h / 2, 18, pr.fromPlayer ? 'rgba(154, 120, 245, 0.35)' : 'rgba(199, 56, 91, 0.3)');
      }
      ctx.fillStyle = pr.color;
      ctx.fillRect(Math.round(pr.x), Math.round(pr.y), pr.w, pr.h);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(pr.x + 3), Math.round(pr.y + 3), Math.max(2, pr.w - 6), Math.max(2, pr.h - 6));
    }

    for (const pt of this.particles) {
      const lifeRatio = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = lifeRatio * (pt.alpha ?? 1);
      ctx.fillStyle = pt.color;
      if (pt.kind === 'rain') {
        const streakH = pt.streakY ?? 5;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 1, streakH);
      } else {
        if (pt.kind === 'spark' && (Math.abs(pt.vx) > 45 || Math.abs(pt.vy) > 45)) {
          const tx = pt.x - pt.vx * 0.018;
          const ty = pt.y - pt.vy * 0.018;
          ctx.fillRect(Math.round(tx), Math.round(ty), pt.size, pt.size);
        }
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
    }
    ctx.globalAlpha = 1;

    // Ambient Floating Embers / Sea Mist Motes
    if (this.settings.graphics !== 'low') {
      for (let m = 0; m < 16; m++) {
        const mx = cx + ((m * 47 + this.elapsed * (8 + (m % 3) * 3)) % VIEW_W);
        const my = cy + 30 + ((m * 29 + Math.sin(this.elapsed * 1.4 + m) * 18) % (VIEW_H - 60));
        ctx.fillStyle = m % 3 === 0 ? 'rgba(199, 56, 91, 0.45)' : 'rgba(154, 120, 245, 0.38)';
        ctx.fillRect(Math.round(mx), Math.round(my), 1, 1);
      }
    }

    // Floating damage numbers
    ctx.font = 'bold 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.fillStyle = '#09080D';
      ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // 11. Foreground Drifting Volumetric Purple Mist & Soft Vignette
    this.backdrop.renderForegroundFog(ctx, cx, this.settings.graphics);

    // 12. Shadow Form Abyssal Veil Overlay on viewport perimeter
    if (this.shadowFormActive > 0) {
      const veilAlpha = Math.min(0.42, 0.22 + 0.12 * Math.sin(this.elapsed * 9));
      const grad = ctx.createRadialGradient(
        VIEW_W / 2,
        VIEW_H / 2,
        VIEW_H * 0.25,
        VIEW_W / 2,
        VIEW_H / 2,
        VIEW_W * 0.65
      );
      grad.addColorStop(0, 'rgba(9, 8, 13, 0)');
      grad.addColorStop(1, `rgba(42, 24, 78, ${veilAlpha.toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  private renderRook(ctx: CanvasRenderingContext2D) {
    if (
      this.shadowFormActive <= 0 &&
      this.invulnTimer > 0 &&
      Math.floor(this.elapsed * 20) % 2 === 0 &&
      this.animState !== 'death'
    ) {
      return;
    }
    const frames = this.sprites.rook[this.animState];
    const fps =
      this.animState === 'special'
        ? 14
        : this.animState === 'run'
        ? 12
        : this.animState.startsWith('attack')
        ? 16
        : 6;
    const idx =
      this.animState === 'death'
        ? Math.min(frames.length - 1, Math.floor(this.animTimer * 5))
        : Math.floor(this.animTimer * fps) % frames.length;
    const frame = frames[idx];

    // Subtle ground shadow when grounded
    if (this.grounded && this.animState !== 'death') {
      ctx.fillStyle = 'rgba(7, 6, 11, 0.48)';
      ctx.fillRect(Math.round(this.px), Math.round(this.py + this.ph - 1), this.pw, 3);
    }

    // Subtle ominous cursed aura emerging gently from Rook's body (deepened in Shadow Form)
    if (this.animState !== 'death') {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * (this.shadowFormActive > 0 ? 8 : 4.2));
      const rcx = this.px + this.pw / 2;
      const rcy = this.py + this.ph * 0.46;
      if (this.settings.graphics !== 'low') {
        const auraRadius = this.shadowFormActive > 0 ? 52 : this.hollowFlameActive > 0 ? 46 : 24 + pulse * 4;
        const auraColor =
          this.shadowFormActive > 0
            ? 'rgba(73, 52, 119, 0.55)'
            : this.hollowFlameActive > 0
            ? 'rgba(154, 120, 245, 0.42)'
            : `rgba(110, 62, 178, ${(0.14 + pulse * 0.07).toFixed(3)})`;
        this.drawGlow(ctx, rcx, rcy, auraRadius, auraColor);
        if (this.shadowFormActive > 0) {
          this.drawGlow(ctx, rcx, rcy, 24, 'rgba(9, 8, 13, 0.65)');
        } else if (this.hollowFlameActive <= 0) {
          this.drawGlow(ctx, rcx, rcy + 3, 15, `rgba(142, 35, 62, ${(0.08 + pulse * 0.05).toFixed(3)})`);
        }
      } else {
        ctx.fillStyle =
          this.shadowFormActive > 0
            ? 'rgba(73, 52, 119, 0.32)'
            : this.hollowFlameActive > 0
            ? 'rgba(154, 120, 245, 0.22)'
            : 'rgba(110, 62, 178, 0.12)';
        ctx.fillRect(Math.round(this.px - 2), Math.round(this.py + 1), this.pw + 4, this.ph - 2);
      }
    }

    ctx.save();
    const drawX = Math.round(this.px + this.pw / 2);
    const footY = Math.round(this.py + this.ph);
    // Subtle squash & stretch for dynamic jump/landing feel
    let sx = 1;
    let sy = 1;
    if (this.landingSquashTimer > 0) {
      const t = this.landingSquashTimer / 0.11;
      sx = 1 + 0.12 * t;
      sy = 1 - 0.1 * t;
    } else if (!this.grounded && this.pvy < -170) {
      sx = 0.92;
      sy = 1.08;
    }
    ctx.translate(drawX, footY);
    ctx.scale(this.facing * sx, sy);
    if (this.shadowFormActive > 0) {
      ctx.globalAlpha = 0.88;
      ctx.filter = 'brightness(0.32) contrast(1.45) drop-shadow(0 0 3px #8D6CE8)';
    }
    ctx.drawImage(frame, -22, -45);
    if (this.shadowFormActive > 0) {
      ctx.filter = 'none';
      ctx.fillStyle = '#FF4D79';
      ctx.fillRect(1, -24, 3, 2);
      ctx.fillStyle = '#D8B4FE';
      ctx.fillRect(2, -24, 1, 1);
    }
    ctx.restore();

    // Glowing Parry Shield Arc in front of Rook
    if (this.parryTimer > 0 && this.animState !== 'death') {
      const isPerf = this.perfectParryTimer > 0;
      const sx = Math.round(this.px + this.pw / 2 + this.facing * 9);
      const sy = Math.round(this.py + this.ph * 0.45);
      ctx.save();
      ctx.strokeStyle = isPerf ? '#F7DC88' : '#A3F0E7';
      ctx.lineWidth = isPerf ? 3 : 2;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(
        sx,
        sy,
        isPerf ? 14 : 12,
        this.facing > 0 ? -Math.PI * 0.44 : Math.PI * 0.56,
        this.facing > 0 ? Math.PI * 0.44 : Math.PI * 1.44
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderEnemy(ctx: CanvasRenderingContext2D, e: EnemyRuntime) {
    let sprite: HTMLCanvasElement;
    if (e.kind === 'forgotten_pirate') {
      const windupIdx = e.stateTimer < 0.18 ? 1 : 0;
      const atkIdx = e.stateTimer > 0.17 ? 0 : e.stateTimer > 0.08 ? 1 : 2;
      sprite =
        e.state === 'windup'
          ? this.sprites.pirate.windup[windupIdx]
          : e.state === 'attack'
          ? this.sprites.pirate.attack[atkIdx]
          : Math.abs(e.vx) > 5
          ? this.sprites.pirate.walk[Math.floor(e.animTimer * 9) % this.sprites.pirate.walk.length]
          : this.sprites.pirate.idle[Math.floor(e.animTimer * 4) % this.sprites.pirate.idle.length];
    } else if (e.kind === 'hollow_creature') {
      const lungeIdx = e.stateTimer < 0.14 ? 1 : 0;
      sprite =
        e.state === 'attack'
          ? this.sprites.hollow.lunge[lungeIdx]
          : this.sprites.hollow.idle[Math.floor(e.animTimer * 8) % this.sprites.hollow.idle.length];
    } else if (e.kind === 'cursed_guardian') {
      const windupIdx = e.stateTimer < 0.24 ? 1 : 0;
      const atkIdx = e.stateTimer > 0.2 ? 0 : e.stateTimer > 0.09 ? 1 : 2;
      sprite =
        e.state === 'windup'
          ? this.sprites.guardian.windup[windupIdx]
          : e.state === 'attack'
          ? this.sprites.guardian.attack[atkIdx]
          : Math.abs(e.vx) > 4
          ? this.sprites.guardian.walk[Math.floor(e.animTimer * 6) % this.sprites.guardian.walk.length]
          : this.sprites.guardian.idle[Math.floor(e.animTimer * 3.5) % this.sprites.guardian.idle.length];
    } else if (e.kind === 'flying_shadow') {
      sprite =
        e.state === 'windup'
          ? this.sprites.shadow.windup[Math.floor(e.animTimer * 10) % this.sprites.shadow.windup.length]
          : e.state === 'attack'
          ? this.sprites.shadow.attack[Math.floor(e.animTimer * 12) % this.sprites.shadow.attack.length]
          : this.sprites.shadow.fly[Math.floor(e.animTimer * 10) % this.sprites.shadow.fly.length];
    } else if (e.kind === 'abyssal_marksman') {
      const windupIdx = e.stateTimer < 0.18 ? 1 : 0;
      const atkIdx = e.stateTimer > 0.14 ? 0 : 1;
      sprite =
        e.state === 'windup'
          ? this.sprites.marksman.windup[windupIdx]
          : e.state === 'attack'
          ? this.sprites.marksman.attack[atkIdx]
          : Math.abs(e.vx) > 5
          ? this.sprites.marksman.walk[Math.floor(e.animTimer * 8) % this.sprites.marksman.walk.length]
          : this.sprites.marksman.idle[Math.floor(e.animTimer * 4) % this.sprites.marksman.idle.length];
    } else if (e.kind === 'plague_berserker') {
      const windupIdx = e.stateTimer < 0.15 ? 1 : 0;
      const atkIdx = e.stateTimer > 0.12 ? 0 : 1;
      sprite =
        e.state === 'windup'
          ? this.sprites.berserker.windup[windupIdx]
          : e.state === 'attack'
          ? this.sprites.berserker.attack[atkIdx]
          : Math.abs(e.vx) > 5
          ? this.sprites.berserker.walk[Math.floor(e.animTimer * 11) % this.sprites.berserker.walk.length]
          : this.sprites.berserker.idle[Math.floor(e.animTimer * 5) % this.sprites.berserker.idle.length];
    } else if (e.kind === 'iron_juggernaut') {
      const windupIdx = e.stateTimer < 0.22 ? 1 : 0;
      const atkIdx = e.stateTimer > 0.16 ? 0 : 1;
      sprite =
        e.state === 'windup'
          ? this.sprites.juggernaut.windup[windupIdx]
          : e.state === 'attack'
          ? this.sprites.juggernaut.attack[atkIdx]
          : Math.abs(e.vx) > 4
          ? this.sprites.juggernaut.walk[Math.floor(e.animTimer * 5) % this.sprites.juggernaut.walk.length]
          : this.sprites.juggernaut.idle[Math.floor(e.animTimer * 3) % this.sprites.juggernaut.idle.length];
    } else if (e.kind === 'void_acolyte') {
      sprite =
        e.state === 'windup'
          ? this.sprites.acolyte.windup[Math.floor(e.animTimer * 10) % this.sprites.acolyte.windup.length]
          : e.state === 'attack'
          ? this.sprites.acolyte.attack[Math.floor(e.animTimer * 12) % this.sprites.acolyte.attack.length]
          : this.sprites.acolyte.fly[Math.floor(e.animTimer * 8) % this.sprites.acolyte.fly.length];
    } else if (this.isBossKind(e.kind)) {
      const bank =
        e.kind === 'shore_warden'
          ? this.sprites.warden
          : e.kind === 'clock_warden'
          ? this.sprites.clockWarden
          : e.kind === 'admiral_veyr'
          ? this.sprites.veyr
          : e.kind === 'void_warden'
          ? this.sprites.voidWarden
          : e.kind === 'tide_heart'
          ? this.sprites.tideHeart
          : this.sprites.boss;
      const windupIdx = e.stateTimer < 0.24 ? 1 : 0;
      const atkIdx = e.stateTimer < 0.2 ? 1 : 0;
      sprite =
        e.state === 'dead'
          ? bank.defeat[0]
          : e.state === 'windup'
          ? bank.windup[windupIdx]
          : e.state === 'attack'
          ? bank.attack[atkIdx]
          : Math.abs(e.vx) > 4
          ? bank.walk[Math.floor(e.animTimer * 6) % bank.walk.length]
          : bank.idle[Math.floor(e.animTimer * 3.5) % bank.idle.length];
    } else {
      sprite = this.sprites.boss.idle[0];
    }

    if (this.isBossKind(e.kind) && e.state !== 'dead' && this.settings.graphics !== 'low') {
      const auraColor =
        e.phase === 2
          ? 'rgba(199, 56, 91, 0.4)'
          : e.kind === 'clock_warden'
          ? 'rgba(247, 220, 136, 0.3)'
          : e.kind === 'admiral_veyr'
          ? 'rgba(199, 56, 91, 0.34)'
          : e.kind === 'void_warden' || e.kind === 'shore_warden'
          ? 'rgba(154, 120, 245, 0.32)'
          : e.kind === 'tide_heart'
          ? 'rgba(163, 240, 231, 0.34)'
          : 'rgba(91, 163, 158, 0.3)';
      this.drawGlow(ctx, e.x + e.w / 2, e.y + e.h / 2, 58, auraColor);
      if (e.phase === 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 46, 84, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(
          e.x + e.w / 2,
          e.y + e.h / 2,
          36 + Math.sin(this.elapsed * 7) * 5,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }
    }

    if (e.kind !== 'flying_shadow' && e.kind !== 'void_acolyte' && e.state !== 'dead') {
      ctx.fillStyle = 'rgba(7, 6, 11, 0.48)';
      ctx.fillRect(Math.round(e.x + 2), Math.round(e.y + e.h - 1), e.w - 4, 3);
    }

    ctx.save();
    if (e.state === 'dead') {
      ctx.globalAlpha = Math.max(0, e.stateTimer / 0.7);
    } else if (e.hitFlash > 0) {
      ctx.filter = 'brightness(2.2) contrast(1.2)';
    }
    const cx = Math.round(e.x + e.w / 2);
    const bottomY = Math.round(e.y + e.h);
    ctx.translate(cx, bottomY);
    ctx.scale(e.facing, 1);
    ctx.drawImage(sprite, -sprite.width / 2, -sprite.height + 3);
    ctx.restore();

    // Telegraph warning indicator
    if (e.state === 'windup') {
      ctx.fillStyle = '#FF6B8B';
      ctx.fillRect(Math.round(e.x + e.w / 2 - 1), Math.round(e.y - 11), 2, 6);
      ctx.fillRect(Math.round(e.x + e.w / 2 - 1), Math.round(e.y - 4), 2, 2);
    }

    // Mini health bar above damaged regular enemies
    if (!this.isBossKind(e.kind) && e.hp < e.maxHp && e.state !== 'dead') {
      const bw = 22;
      const bx = Math.round(e.x + e.w / 2 - bw / 2);
      const by = Math.round(e.y - 6);
      ctx.fillStyle = '#07060B';
      ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
      ctx.fillStyle = '#C7385B';
      ctx.fillRect(bx, by, Math.round((e.hp / e.maxHp) * bw), 2);
    }
  }

  private drawGlow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  public pushHud() {
    const boss = this.enemies.find((e) => this.isBossKind(e.kind) && e.state !== 'dead');
    let nearInteractable: HudSnapshot['nearInteractable'] = null;

    for (const ch of this.level.chests) {
      if (!this.openedChests.has(ch.id) && Math.hypot(this.px - ch.x, this.py - ch.y) < 34) {
        nearInteractable = { type: 'chest', labelAr: 'فتح الصندوق [E]', labelEn: 'Open Chest [E]' };
        break;
      }
    }
    if (!nearInteractable) {
      for (const lr of this.level.lore) {
        if (Math.hypot(this.px - lr.x, this.py - lr.y) < 34) {
          nearInteractable = { type: 'lore', labelAr: 'قراءة النقش [E]', labelEn: 'Read Tablet [E]' };
          break;
        }
      }
    }
    if (
      !nearInteractable &&
      this.level.miraPos &&
      Math.hypot(this.px - this.level.miraPos.x, this.py - this.level.miraPos.y) < 42
    ) {
      nearInteractable = { type: 'mira', labelAr: 'التحدث مع ميرا [E]', labelEn: 'Speak with Mira [E]' };
    }

    const bossNameAr = this.level.bossArena?.nameAr || 'زعيم المرحلة';
    const bossNameEn = this.level.bossArena?.nameEn || 'Stage Boss';

    this.callbacks.onHudUpdate({
      hp: this.hp,
      maxHp: this.maxHp,
      coins: this.saveData.coins,
      potions: this.saveData.potions ?? 0,
      parryCooldown: this.parryCooldown,
      parryMaxCooldown: this.parryMaxCooldown,
      parryActive: this.parryTimer,
      equippedWeapon: this.saveData.equippedWeapon ?? 'rook_cutlass',
      dashCooldown: this.dashCooldown,
      dashMaxCooldown: this.dashMaxCooldown,
      hollowFlameCooldown: this.hollowFlameCooldown,
      hollowFlameMaxCooldown: this.hollowFlameMaxCooldown,
      hollowFlameActive: this.hollowFlameActive,
      burstCooldown: this.burstCooldown,
      burstMaxCooldown: this.burstMaxCooldown,
      burstActive: this.burstActive,
      shadowFormCooldown: this.shadowFormCooldown,
      shadowFormMaxCooldown: this.shadowFormMaxCooldown,
      shadowFormActive: this.shadowFormActive,
      shadowFormDuration: this.shadowFormDuration,
      doubleJumpUnlocked: this.saveData.doubleJumpUnlocked,
      levelIndex: this.level.index,
      levelTitleAr: this.level.titleAr,
      levelTitleEn: this.level.titleEn,
      checkpointNoticeTimer: this.checkpointNoticeTimer,
      checkpointMessageAr: this.checkpointMessageAr,
      checkpointMessageEn: this.checkpointMessageEn,
      boss: boss
        ? {
            active: true,
            nameAr: bossNameAr,
            nameEn: bossNameEn,
            hp: boss.hp,
            maxHp: boss.maxHp,
            phase: boss.phase,
          }
        : null,
      nearInteractable,
      nearLadder: this.isNearLadder(),
      comboHits: this.comboHits,
      comboStep: this.comboStep,
      comboTimer: this.comboDecayTimer,
      stageTimeSec: this.stageTimeSec,
      stageDamageCount: this.stageDamageCount,
      stageMaxCombo: this.stageMaxCombo,
      lastStageRank: this.lastStageRank,
      bossRush: this.bossRushState ? { ...this.bossRushState } : null,
      gamepadConnected: this.gamepadConnected,
      inventoryIds: [...this.saveData.inventory],
      discoveredLoreIds: [...this.saveData.discoveredLore],
    });
  }
}
