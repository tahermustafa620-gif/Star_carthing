import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Backpack,
  Coins,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  HeartPulse,
  LogOut,
  Maximize2,
  Minimize2,
  Moon,
  Move,
  Pause,
  RotateCcw,
  ScrollText,
  Settings,
  Shield,
  Skull,
  Smartphone,
  Sparkles,
  Sword,
  Terminal,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { PirateRebornEngine, WeaponImpactEvent, WeatherStepContext } from '../game/engine';
import { t, WEAPONS_CATALOG } from '../game/i18n';
import { LEVELS } from '../game/levels';
import {
  AchievementDef,
  ActiveSkillId,
  BreakableBehaviorConfig,
  BreakableImpactContext,
  BreakableImpactResult,
  ComboCombatConfig,
  ComboStepContext,
  ComboStepResult,
  CutsceneSceneDef,
  DevCheatsState,
  DevCommandAction,
  DialogueLine,
  EnemyBehaviorConfig,
  EnemyStateStepContext,
  EnemyStateStepResult,
  GameScreenState,
  GameSettings,
  GraphicsQuality,
  HudSnapshot,
  PlayerMovementPhysics,
  PlayerUpgrades,
  PlayerVelocityStepContext,
  SaveData,
  StageRankGrade,
  TouchHudOffsets,
  WeaponId,
  WeatherMode,
} from '../game/types';
import { AtmosphericParticles } from './AtmosphericParticles';
import { CutsceneOverlay } from './CutsceneOverlay';
import { DialogueBox } from './DialogueBox';
import { TouchControls } from './TouchControls';

interface GameViewProps {
  screenState: GameScreenState;
  settings: GameSettings;
  saveData: SaveData;
  startConfig: { levelIndex: number; fromCheckpoint: boolean; mode?: 'story' | 'boss_rush'; nonce: number };
  devUnlocked: boolean;
  devCheats: DevCheatsState;
  touchEditorOpen: boolean;
  onScreenStateChange: (state: GameScreenState) => void;
  onSaveUpdate: (save: SaveData) => void;
  onUpdateSettings: (next: GameSettings) => void;
  onDialogueAppend: (lines: DialogueLine[]) => void;
  onOpenSettings: () => void;
  onOpenArchive: (tab: 'inventory' | 'bestiary' | 'achievements' | 'history') => void;
  onOpenDevMenu: () => void;
  onOpenTouchEditor: () => void;
  onCloseTouchEditor: () => void;
  onRegisterDevRunner: (runner: ((action: DevCommandAction) => void) | null) => void;
  onToggleMute: () => void;
  onReturnTitle: () => void;
}

const INITIAL_HUD: HudSnapshot = {
  hp: 100,
  maxHp: 100,
  coins: 0,
  potions: 2,
  parryCooldown: 0,
  parryMaxCooldown: 0.85,
  parryActive: 0,
  equippedWeapon: 'rook_cutlass',
  dashCooldown: 0,
  dashMaxCooldown: 0.65,
  hollowFlameCooldown: 0,
  hollowFlameMaxCooldown: 4.2,
  hollowFlameActive: 0,
  burstCooldown: 0,
  burstMaxCooldown: 6.2,
  burstActive: 0,
  shadowFormCooldown: 0,
  shadowFormMaxCooldown: 8.5,
  shadowFormActive: 0,
  shadowFormDuration: 3.2,
  doubleJumpUnlocked: false,
  levelIndex: 0,
  levelTitleAr: 'الفصل ١ · الشاطئ المحطّم',
  levelTitleEn: 'Chapter I · The Broken Shore',
  checkpointNoticeTimer: 0,
  checkpointMessageAr: '',
  checkpointMessageEn: '',
  boss: null,
  nearInteractable: null,
  nearLadder: false,
  comboHits: 0,
  comboStep: 0,
  comboTimer: 0,
  stageTimeSec: 0,
  stageDamageCount: 0,
  stageMaxCombo: 0,
  lastStageRank: null,
  bossRush: null,
  gamepadConnected: false,
  inventoryIds: [],
  discoveredLoreIds: [],
};

// Physical acceleration & friction step for responsive platforming without slippery sliding
function stepPlayerVelocity(
  ctx: PlayerVelocityStepContext,
  phys: PlayerMovementPhysics
): number {
  const sens = ctx.sensitivity || 1;
  const attackSlow = ctx.attacking ? 0.55 : 1;
  const maxVx = phys.maxSpeed * sens * attackSlow;
  const targetVx = ctx.dir * maxVx;

  if (ctx.dir !== 0) {
    const reversing = ctx.vx !== 0 && Math.sign(ctx.dir) !== Math.sign(ctx.vx);
    const accelRate = reversing
      ? phys.turnAcceleration * (ctx.grounded ? 1 : 0.7)
      : ctx.grounded
      ? phys.groundAcceleration
      : phys.airAcceleration;
    const step = accelRate * sens * ctx.dt;
    if (Math.abs(targetVx - ctx.vx) <= step) {
      return targetVx;
    }
    return ctx.vx + Math.sign(targetVx - ctx.vx) * step;
  }

  const frictionRate = ctx.grounded ? phys.groundFriction : phys.airFriction;
  const frictionStep = frictionRate * ctx.dt;
  if (Math.abs(ctx.vx) <= Math.max(frictionStep, phys.stopThreshold)) {
    return 0;
  }
  return ctx.vx - Math.sign(ctx.vx) * frictionStep;
}

// Tuned physical acceleration & friction to prevent platform sliding and sharpen landing/turn control
const PLAYER_MOVEMENT_PHYSICS: PlayerMovementPhysics = {
  maxSpeed: 132,
  groundAcceleration: 1350,
  groundFriction: 2250,
  turnAcceleration: 2800,
  airAcceleration: 920,
  airFriction: 1150,
  stopThreshold: 5,
  stepVelocity: stepPlayerVelocity,
};

const randRange = (min: number, max: number) => min + Math.random() * Math.max(0.05, max - min);

// Enemy State Machine: handles random idle pauses, patrol look-arounds, ledge checks, chase & varied attacks
function stepEnemyStateMachine(
  ctx: EnemyStateStepContext,
  cfg: EnemyBehaviorConfig
): EnemyStateStepResult | null {
  if (
    ctx.kind === 'drowned_captain' ||
    ctx.kind === 'shore_warden' ||
    ctx.kind === 'clock_warden' ||
    ctx.kind === 'admiral_veyr' ||
    ctx.kind === 'void_warden' ||
    ctx.kind === 'tide_heart' ||
    ctx.state === 'dead' ||
    ctx.state === 'hurt'
  ) {
    return null;
  }

  const isFlying = ctx.kind === 'flying_shadow' || ctx.kind === 'void_acolyte';
  const aggroRange = isFlying
    ? cfg.flyingAggroRange
    : ctx.kind === 'cursed_guardian' || ctx.kind === 'iron_juggernaut'
    ? cfg.groundAggroRange + 22
    : cfg.groundAggroRange;
  const vertReach = isFlying ? 190 : 68;
  const meleeRange =
    ctx.kind === 'iron_juggernaut'
      ? 40
      : ctx.kind === 'plague_berserker'
      ? 34
      : ctx.kind === 'cursed_guardian'
      ? 38
      : ctx.kind === 'hollow_creature'
      ? 44
      : 32;

  if (ctx.state === 'idle_pause') {
    if (ctx.dist < aggroRange && Math.abs(ctx.dy) < vertReach) {
      if (isFlying || ctx.hasGroundAhead || Math.sign(ctx.dx) !== ctx.facing) {
        return { nextState: 'chase', nextDecisionTimer: randRange(1.05, 2.0) };
      }
    }
    if (ctx.decisionTimer <= 0) {
      const flip = !ctx.hasGroundAhead || Math.random() < cfg.turnLookChance;
      return {
        nextState: 'patrol',
        nextFacing: flip ? (ctx.facing === 1 ? -1 : 1) : ctx.facing,
        nextDecisionTimer: randRange(cfg.patrolDurationMin, cfg.patrolDurationMax),
      };
    }
    return null;
  }

  if (ctx.state === 'patrol') {
    if (ctx.dist < aggroRange && Math.abs(ctx.dy) < vertReach) {
      return { nextState: 'chase', nextDecisionTimer: randRange(1.05, 2.0) };
    }
    if (ctx.atPatrolEdge || (!isFlying && !ctx.hasGroundAhead)) {
      return {
        nextState: 'idle_pause',
        nextDecisionTimer: randRange(cfg.pauseDurationMin * 0.65, cfg.pauseDurationMax * 0.7),
      };
    }
    if (ctx.decisionTimer <= 0) {
      if (Math.random() < cfg.pauseChance) {
        return {
          nextState: 'idle_pause',
          nextDecisionTimer: randRange(cfg.pauseDurationMin, cfg.pauseDurationMax),
        };
      }
      return {
        nextFacing: Math.random() < cfg.turnLookChance ? (ctx.facing === 1 ? -1 : 1) : ctx.facing,
        nextDecisionTimer: randRange(cfg.patrolDurationMin, cfg.patrolDurationMax),
      };
    }
    return null;
  }

  if (ctx.state === 'chase') {
    if (ctx.dist > aggroRange * 1.75) {
      return {
        nextState: 'idle_pause',
        nextDecisionTimer: randRange(cfg.pauseDurationMin, cfg.pauseDurationMax),
      };
    }
    if (!isFlying && !ctx.hasGroundAhead && ctx.dist > meleeRange) {
      return {
        nextState: 'idle_pause',
        nextDecisionTimer: randRange(0.28, 0.55),
      };
    }
    if (!isFlying && ctx.decisionTimer <= 0 && ctx.dist > meleeRange + 18) {
      return { nextState: 'idle_pause', nextDecisionTimer: randRange(0.18, 0.36) };
    }
    if (ctx.attackCooldown <= 0) {
      if (ctx.kind === 'void_acolyte' && ctx.dist < 165) {
        return { nextState: 'windup', nextStateTimer: 0.38, nextAttackPattern: 1 };
      }
      if (isFlying && ctx.dist < 142) {
        return { nextState: 'windup', nextStateTimer: 0.36, nextAttackPattern: 0 };
      }
      if (ctx.kind === 'abyssal_marksman') {
        if (ctx.dist >= 42 && ctx.dist < 155) {
          return { nextState: 'windup', nextStateTimer: 0.44, nextAttackPattern: 1 };
        }
        if (ctx.dist < 42) {
          return { nextState: 'windup', nextStateTimer: 0.34, nextAttackPattern: 0 };
        }
      }
      if (!isFlying && ctx.dist < meleeRange) {
        return {
          nextState: 'windup',
          nextStateTimer:
            ctx.kind === 'plague_berserker'
              ? 0.26
              : ctx.kind === 'iron_juggernaut'
              ? 0.45
              : ctx.kind === 'cursed_guardian'
              ? 0.44
              : 0.32,
          nextAttackPattern: 0,
        };
      }
      // Mid-range varied attacks for forgotten_pirate (cursed shot or lunge)
      if (
        ctx.kind === 'forgotten_pirate' &&
        ctx.dist >= meleeRange &&
        ctx.dist < 120 &&
        Math.random() < ctx.dt * 2.2
      ) {
        const useRanged = ctx.dist > 52 && Math.random() < 0.65;
        return {
          nextState: 'windup',
          nextStateTimer: useRanged ? 0.4 : 0.34,
          nextAttackPattern: useRanged ? 1 : 0,
        };
      }
    }
  }

  return null;
}

// Enemy State Machine config: tougher, faster aggro, shorter attack recovery & dynamic patrol pauses
const ENEMY_STATE_MACHINE_CONFIG: EnemyBehaviorConfig = {
  patrolDurationMin: 1.15,
  patrolDurationMax: 2.35,
  pauseDurationMin: 0.5,
  pauseDurationMax: 1.25,
  pauseChance: 0.55,
  turnLookChance: 0.45,
  groundAggroRange: 158,
  flyingAggroRange: 185,
  flyingAttackCooldown: 1.8,
  attackCooldown: 0.72,
  stepEnemyState: stepEnemyStateMachine,
};

// Breakable Environment Impact Rules: crates, cursed barrels & fragile planks shatter on violent impacts
function evaluateBreakableCollision(ctx: BreakableImpactContext): BreakableImpactResult {
  if (ctx.impactSource === 'dive_slam' || ctx.impactSource === 'skill_burst') {
    return {
      damage: ctx.hp,
      shouldBreak: true,
      bouncePlayer: ctx.kind !== 'fragile_plank' && ctx.impactSource === 'dive_slam',
      shakeIntensity: 3.4,
    };
  }
  if (ctx.impactSource === 'dash_ram') {
    return {
      damage: ctx.hp,
      shouldBreak: true,
      bouncePlayer: false,
      shakeIntensity: 2.8,
    };
  }
  if (ctx.impactSource === 'heavy_fall') {
    const heavyDmg = ctx.kind === 'fragile_plank' ? ctx.hp : ctx.impactSpeed >= 310 ? 18 : 11;
    return {
      damage: heavyDmg,
      shouldBreak: heavyDmg >= ctx.hp,
      bouncePlayer: false,
      shakeIntensity: 2.5,
    };
  }
  if (ctx.impactSource === 'step_load') {
    return {
      damage: 6,
      shouldBreak: ctx.hp <= 6,
      bouncePlayer: false,
      shakeIntensity: 1.2,
    };
  }
  const dmg = ctx.impactSource === 'sword_heavy' ? 24 : ctx.kind === 'cursed_barrel' ? 18 : 12;
  return {
    damage: dmg,
    shouldBreak: dmg >= ctx.hp,
    bouncePlayer: false,
    shakeIntensity: ctx.impactSource === 'sword_heavy' ? 2.6 : 1.8,
  };
}

const BREAKABLE_BEHAVIOR_CONFIG: BreakableBehaviorConfig = {
  evaluateImpact: evaluateBreakableCollision,
};

// Fast Chained 4-Hit Combo Combat System: quick slash -> cross-cut -> crescent cleave -> Crimson Void Finisher
function evaluateCombatCombo(ctx: ComboStepContext): ComboStepResult {
  const nextStep = (ctx.currentStep % 4) + 1;
  const speedScale = ctx.inShadowForm ? 0.84 : Math.max(0.84, 1 - ctx.agilityLevel * 0.04);
  const streakBonus = Math.min(6, Math.floor(ctx.comboHits / 3) * 2);
  const airBonusReach = ctx.grounded ? 0 : 4;

  if (nextStep === 1) {
    return {
      nextStep: 1,
      duration: 0.155 * speedScale,
      cancelAfter: 0.085 * speedScale,
      comboResetWindow: 0.68,
      hitWindowStart: 0.145 * speedScale,
      hitWindowEnd: 0.02,
      reach: 31 + airBonusReach,
      baseDamage: 15 + ctx.bladeLevel * 5 + streakBonus,
      lungeVx: 72,
      knockbackVx: 84,
      heavy: false,
      finisherWave: false,
      arcColor: '#FF6B8B',
    };
  }
  if (nextStep === 2) {
    return {
      nextStep: 2,
      duration: 0.155 * speedScale,
      cancelAfter: 0.085 * speedScale,
      comboResetWindow: 0.68,
      hitWindowStart: 0.145 * speedScale,
      hitWindowEnd: 0.02,
      reach: 35 + airBonusReach,
      baseDamage: 20 + ctx.bladeLevel * 5 + streakBonus,
      lungeVx: 90,
      knockbackVx: 98,
      heavy: false,
      finisherWave: false,
      arcColor: '#F7DC88',
    };
  }
  if (nextStep === 3) {
    return {
      nextStep: 3,
      duration: 0.175 * speedScale,
      cancelAfter: 0.105 * speedScale,
      comboResetWindow: 0.75,
      hitWindowStart: 0.165 * speedScale,
      hitWindowEnd: 0.02,
      reach: 40 + airBonusReach,
      baseDamage: 27 + ctx.bladeLevel * 6 + streakBonus,
      lungeVx: 114,
      knockbackVx: 126,
      heavy: true,
      finisherWave: false,
      arcColor: '#9A78F5',
    };
  }
  return {
    nextStep: 4,
    duration: 0.24 * speedScale,
    cancelAfter: 0.035,
    comboResetWindow: 0.56,
    hitWindowStart: 0.22 * speedScale,
    hitWindowEnd: 0.03,
    reach: 46 + airBonusReach,
    baseDamage: 40 + ctx.bladeLevel * 7 + streakBonus,
    lungeVx: 150,
    knockbackVx: 180,
    heavy: true,
    finisherWave: true,
    arcColor: '#D8B4FE',
  };
}

const COMBO_COMBAT_CONFIG: ComboCombatConfig = {
  maxSteps: 4,
  comboStreakTimeout: 2.4,
  evaluateComboStep: evaluateCombatCombo,
};

const UPGRADE_COSTS = [12, 22, 35] as const;

interface UpgradeCardDef {
  key: keyof PlayerUpgrades;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  bonusAr: string;
  bonusEn: string;
  accent: string;
}

const UPGRADE_DEFS: UpgradeCardDef[] = [
  {
    key: 'bladeLevel',
    titleAr: 'نصل الوريث الملعون',
    titleEn: 'Cursed Cutlass Mastery',
    descAr: 'يصقل الضربات المتتالية بضرر إضافي ضد أتباع المدّ.',
    descEn: 'Sharpens Rook’s 3-hit combo with extra lethal edge.',
    bonusAr: '+5 ضرر للسيف / مستوى',
    bonusEn: '+5 Cutlass DMG / lv',
    accent: 'text-[#FF6B8B]',
  },
  {
    key: 'vitalityLevel',
    titleAr: 'دم أسترافال الملكي',
    titleEn: 'Royal Astraval Vitality',
    descAr: 'يرفع الحد الأقصى للحياة ويعيد تنشيط طاقة روك فورًا.',
    descEn: 'Expands maximum HP and restores gained vitality immediately.',
    bonusAr: '+20 حياة قصوى / مستوى',
    bonusEn: '+20 Max HP / lv',
    accent: 'text-[#C7385B]',
  },
  {
    key: 'flameLevel',
    titleAr: 'جمر لهب الفراغ',
    titleEn: 'Hollow Flame Focus',
    descAr: 'يقلص زمن الانتظار ويزيد قوة موجة اللهب الأرجوانية.',
    descEn: 'Reduces cooldown and empowers the violet wave & nova.',
    bonusAr: '-0.55ث تبريد و+8 ضرر',
    bonusEn: '-0.55s CD & +8 Flame DMG',
    accent: 'text-[#D8B4FE]',
  },
  {
    key: 'agilityLevel',
    titleAr: 'خطوة الظل البحري',
    titleEn: 'Sea-Shadow Agility',
    descAr: 'يزيد رشاقة الحركة ويسرّع شحن الاندفاع الشبحى.',
    descEn: 'Boosts movement speed and shortens Shadow Dash recovery.',
    bonusAr: '+8% سرعة وتبريد اندفاع أسرع',
    bonusEn: '+8% Speed & faster Dash CD',
    accent: 'text-[#A3F0E7]',
  },
];

// Dynamic Weather System driven through the engine's existing Particle System
function stepAstravalWeather(
  ctx: WeatherStepContext,
  state: { accumulator: number; mode: WeatherMode }
) {
  if (ctx.graphics === 'low') return;

  // Cycle smoothly between drifting grey Astraval ash-snow and cold light rain
  const cyclePos = ctx.elapsed % 46;
  const isCitadel = ctx.levelIndex >= 6 && ctx.levelIndex <= 8;
  const isFinalTide = ctx.levelIndex >= 12;
  const targetMode: WeatherMode =
    ctx.levelIndex === 1 || isFinalTide
      ? cyclePos < 30
        ? 'light_rain'
        : 'ash_snow'
      : cyclePos < 28
      ? 'ash_snow'
      : 'light_rain';
  state.mode = targetMode;

  const qualityMult = ctx.graphics === 'high' ? 1 : 0.55;
  const gust = Math.sin(ctx.elapsed * 0.45) * 14;
  const spawnRate = (targetMode === 'ash_snow' ? 22 : 34) * qualityMult;

  state.accumulator += ctx.dt * spawnRate;
  const count = Math.min(5, Math.floor(state.accumulator));
  state.accumulator -= count;

  for (let i = 0; i < count; i++) {
    const x = ctx.camX - 24 + Math.random() * (ctx.viewW + 64);
    const y = ctx.camY - 6 - Math.random() * 14;

    if (targetMode === 'ash_snow') {
      const pale = Math.random() > 0.35;
      ctx.spawnParticle({
        x,
        y,
        vx: -14 + gust * 0.7 + (Math.random() - 0.5) * 10,
        vy: isCitadel ? 16 + Math.random() * 16 : 20 + Math.random() * 18,
        size: Math.random() > 0.75 ? 2 : 1,
        color: isCitadel ? (pale ? '#FF6B8B' : '#711E36') : pale ? '#B8B0C2' : '#7A7285',
        life: 6.5,
        maxLife: 6.5,
        gravity: 0,
        kind: 'snow',
        alpha: pale ? 0.52 : 0.38,
      });
    } else {
      const misty = Math.random() > 0.6;
      ctx.spawnParticle({
        x,
        y,
        vx: -38 + gust,
        vy: 155 + Math.random() * 55,
        size: 1,
        streakY: misty ? 4 : 6,
        color: isFinalTide ? '#FF6B8B' : misty ? '#9A78F5' : '#A3B8C8',
        life: 2.2,
        maxLife: 2.2,
        gravity: 0,
        kind: 'rain',
        alpha: misty ? 0.28 : 0.36,
      });
    }
  }
}

interface ImpactParticle {
  kind: 'spark' | 'shard' | 'ring' | 'slash';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  gravity: number;
  drag: number;
  angle: number;
  spin: number;
  color: string;
  secondary?: string;
  life: number;
  maxLife: number;
}

function mapNormalizedImpactPoint(
  nx: number,
  ny: number,
  width: number,
  height: number,
  useCover: boolean
): { x: number; y: number } {
  const intrinsicAspect = 480 / 270;
  const boxAspect = width / Math.max(1, height);
  let drawW = width;
  let drawH = height;
  let offX = 0;
  let offY = 0;
  if (useCover ? boxAspect > intrinsicAspect : boxAspect < intrinsicAspect) {
    drawW = width;
    drawH = width / intrinsicAspect;
    offY = (height - drawH) / 2;
  } else {
    drawH = height;
    drawW = height * intrinsicAspect;
    offX = (width - drawW) / 2;
  }
  return {
    x: offX + nx * drawW,
    y: offY + ny * drawH,
  };
}

function spawnWeaponImpactParticles(
  pool: ImpactParticle[],
  event: WeaponImpactEvent,
  canvasWidth: number,
  canvasHeight: number,
  useCover: boolean,
  graphics: GraphicsQuality
) {
  const { x, y } = mapNormalizedImpactPoint(event.nx, event.ny, canvasWidth, canvasHeight, useCover);
  const scaleMult = graphics === 'low' ? 0.5 : graphics === 'medium' ? 0.75 : 1;
  const scaleFactor = Math.max(0.9, Math.min(2.2, canvasWidth / 480));

  if (event.kind === 'enemy_guard') {
    pool.push({
      kind: 'ring',
      x,
      y,
      vx: 0,
      vy: 0,
      size: 28 * scaleFactor,
      gravity: 0,
      drag: 0,
      angle: 0,
      spin: 0,
      color: '#F7DC88',
      life: 0.2,
      maxLife: 0.2,
    });
    const count = Math.max(5, Math.round(10 * scaleMult));
    for (let i = 0; i < count; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.4 + (event.dir > 0 ? Math.PI : 0);
      const spd = (110 + Math.random() * 190) * scaleFactor;
      pool.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35 * scaleFactor,
        size: (2 + Math.random() * 2) * scaleFactor,
        gravity: 340 * scaleFactor,
        drag: 2.8,
        angle: ang,
        spin: 0,
        color: i % 2 === 0 ? '#FFF3C4' : '#F0CF7B',
        life: 0.22 + Math.random() * 0.14,
        maxLife: 0.36,
      });
    }
    return;
  }

  if (event.kind === 'crate_hit' || event.kind === 'crate_break') {
    const isBreak = event.kind === 'crate_break';
    const isCursed = event.crateKind === 'cursed_barrel';

    if (isBreak) {
      pool.push({
        kind: 'ring',
        x,
        y,
        vx: 0,
        vy: 0,
        size: (isCursed ? 54 : 36) * scaleFactor,
        gravity: 0,
        drag: 0,
        angle: 0,
        spin: 0,
        color: isCursed ? '#9A78F5' : '#F0CF7B',
        life: 0.24,
        maxLife: 0.24,
      });
    }

    const shardCount = Math.max(4, Math.round((isBreak ? 16 : 6) * scaleMult));
    for (let i = 0; i < shardCount; i++) {
      const ang = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8 + event.dir * 0.25;
      const spd = ((isBreak ? 95 : 65) + Math.random() * (isBreak ? 185 : 100)) * scaleFactor;
      const palette = isCursed
        ? ['#9A78F5', '#C7385B', '#7C5A3C']
        : ['#D4A373', '#A87D56', '#6B4E35'];
      pool.push({
        kind: 'shard',
        x: x + (Math.random() - 0.5) * 14 * scaleFactor,
        y: y + (Math.random() - 0.5) * 14 * scaleFactor,
        vx: Math.cos(ang) * spd + event.dir * 45 * scaleFactor,
        vy: Math.sin(ang) * spd - (isBreak ? 90 : 50) * scaleFactor,
        size: (isBreak ? 3.5 + Math.random() * 3.5 : 2.5 + Math.random() * 2) * scaleFactor,
        gravity: 540 * scaleFactor,
        drag: 1.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 16,
        color: palette[i % palette.length],
        life: (isBreak ? 0.42 : 0.28) + Math.random() * 0.22,
        maxLife: 0.64,
      });
    }

    const sparkCount = Math.max(3, Math.round((isBreak ? 10 : 5) * scaleMult));
    for (let i = 0; i < sparkCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (80 + Math.random() * 140) * scaleFactor;
      pool.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: (2 + Math.random() * 1.5) * scaleFactor,
        gravity: 220 * scaleFactor,
        drag: 3.4,
        angle: ang,
        spin: 0,
        color: isCursed ? (i % 2 === 0 ? '#D8B4FE' : '#FF6B8B') : '#F7DC88',
        life: 0.2 + Math.random() * 0.14,
        maxLife: 0.34,
      });
    }
    return;
  }

  // Enemy weapon hit (normal or heavy / combo finisher)
  const isHeavy = event.kind === 'enemy_heavy';
  pool.push({
    kind: 'slash',
    x,
    y,
    vx: event.dir * 26 * scaleFactor,
    vy: 0,
    size: (isHeavy ? 42 : 28) * scaleFactor,
    gravity: 0,
    drag: 0,
    angle: (event.comboStep % 2 === 0 ? -0.55 : 0.48) * event.dir,
    spin: 0,
    color: isHeavy ? '#F0CF7B' : '#FF6B8B',
    secondary: '#FFFFFF',
    life: isHeavy ? 0.16 : 0.12,
    maxLife: isHeavy ? 0.16 : 0.12,
  });

  if (isHeavy) {
    pool.push({
      kind: 'ring',
      x,
      y,
      vx: 0,
      vy: 0,
      size: 46 * scaleFactor,
      gravity: 0,
      drag: 0,
      angle: 0,
      spin: 0,
      color: event.comboStep >= 4 ? '#D8B4FE' : '#FF6B8B',
      life: 0.22,
      maxLife: 0.22,
    });
  }

  const sparkCount = Math.max(5, Math.round((isHeavy ? 18 : 10) * scaleMult));
  for (let i = 0; i < sparkCount; i++) {
    const spread = (Math.random() - 0.5) * 1.85;
    const baseAng = event.dir > 0 ? 0 : Math.PI;
    const ang = baseAng + spread;
    const spd = ((isHeavy ? 140 : 105) + Math.random() * (isHeavy ? 230 : 155)) * scaleFactor;
    const colors = isHeavy
      ? ['#FFF3C4', '#FF6B8B', '#D8B4FE', '#C7385B']
      : ['#FFE4EA', '#FF6B8B', '#C7385B'];
    pool.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 24 * scaleFactor,
      size: (isHeavy ? 2.4 + Math.random() * 2.2 : 1.8 + Math.random() * 1.6) * scaleFactor,
      gravity: 280 * scaleFactor,
      drag: 3.1,
      angle: ang,
      spin: 0,
      color: colors[i % colors.length],
      life: (isHeavy ? 0.28 : 0.2) + Math.random() * 0.15,
      maxLife: 0.43,
    });
  }
}

export const GameView: React.FC<GameViewProps> = ({
  screenState,
  settings,
  saveData,
  startConfig,
  devUnlocked,
  devCheats,
  touchEditorOpen,
  onScreenStateChange,
  onSaveUpdate,
  onUpdateSettings,
  onDialogueAppend,
  onOpenSettings,
  onOpenArchive,
  onOpenDevMenu,
  onOpenTouchEditor,
  onCloseTouchEditor,
  onRegisterDevRunner,
  onToggleMute,
  onReturnTitle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const impactCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const impactParticlesRef = useRef<ImpactParticle[]>([]);
  const impactRafRef = useRef<number | null>(null);
  const impactLastTsRef = useRef<number>(0);
  const graphicsRef = useRef<GraphicsQuality>(settings.graphics);
  const canvasShakeWrapRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotionRef = useRef(false);
  const engineRef = useRef<PirateRebornEngine | null>(null);
  const latestHudRef = useRef<HudSnapshot>(INITIAL_HUD);
  const hudSyncRafRef = useRef<number | null>(null);
  const weatherStateRef = useRef<{ accumulator: number; mode: WeatherMode }>({
    accumulator: 0,
    mode: 'ash_snow',
  });
  const skillVisualRef = useRef<{
    dash: { cooldown: number; maxCooldown: number; active: number };
    flame: { cooldown: number; maxCooldown: number; active: number };
    burst: { cooldown: number; maxCooldown: number; active: number };
    shadowForm: { cooldown: number; maxCooldown: number; active: number };
    lastTs: number;
  }>({
    dash: { cooldown: 0, maxCooldown: 0.65, active: 0 },
    flame: { cooldown: 0, maxCooldown: 4.2, active: 0 },
    burst: { cooldown: 0, maxCooldown: 6.2, active: 0 },
    shadowForm: { cooldown: 0, maxCooldown: 8.5, active: 0 },
    lastTs: 0,
  });
  const flameBarRef = useRef<HTMLDivElement | null>(null);
  const flameTextRef = useRef<HTMLSpanElement | null>(null);
  const flameIconWrapRef = useRef<HTMLSpanElement | null>(null);
  const skillSlotRefs = useRef<Record<ActiveSkillId, HTMLButtonElement | null>>({
    dash: null,
    flame: null,
    burst: null,
    shadowForm: null,
  });
  const skillSweepRefs = useRef<Record<ActiveSkillId, HTMLDivElement | null>>({
    dash: null,
    flame: null,
    burst: null,
    shadowForm: null,
  });
  const skillBarRefs = useRef<Record<ActiveSkillId, HTMLDivElement | null>>({
    dash: null,
    flame: null,
    burst: null,
    shadowForm: null,
  });
  const skillStatusRefs = useRef<Record<ActiveSkillId, HTMLSpanElement | null>>({
    dash: null,
    flame: null,
    burst: null,
    shadowForm: null,
  });
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [activeDialogue, setActiveDialogue] = useState<DialogueLine[] | null>(null);
  const [activeCutscene, setActiveCutscene] = useState<CutsceneSceneDef | null>(null);
  const [upgradesOpen, setUpgradesOpen] = useState(false);
  const [upgradeTab, setUpgradeTab] = useState<'upgrades' | 'arsenal'>('upgrades');
  const [achievementToast, setAchievementToast] = useState<AchievementDef | null>(null);
  const achievementToastTimerRef = useRef<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [portraitHintDismissed, setPortraitHintDismissed] = useState(false);
  const [isPortraitMobile, setIsPortraitMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth * 1.15 && window.innerWidth < 768 : false
  );
  const [useCoverViewport, setUseCoverViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= window.innerHeight * 1.1 : true
  );
  const useCoverViewportRef = useRef(useCoverViewport);
  useCoverViewportRef.current = useCoverViewport;
  graphicsRef.current = settings.graphics;

  const s = t(settings.language);
  const lang = settings.language;
  const upgrades: PlayerUpgrades = {
    bladeLevel: saveData.upgrades?.bladeLevel ?? 0,
    vitalityLevel: saveData.upgrades?.vitalityLevel ?? 0,
    flameLevel: saveData.upgrades?.flameLevel ?? 0,
    agilityLevel: saveData.upgrades?.agilityLevel ?? 0,
  };

  useEffect(() => {
    const syncViewport = () => {
      const nextCover = window.innerWidth >= window.innerHeight * 1.1;
      setUseCoverViewport(nextCover);
      setIsFullscreen(Boolean(document.fullscreenElement));
      setIsPortraitMobile(window.innerHeight > window.innerWidth * 1.15 && window.innerWidth < 768);
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    document.addEventListener('fullscreenchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      document.removeEventListener('fullscreenchange', syncViewport);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        const orientation = (screen as Screen & { orientation?: { lock?: (o: string) => Promise<void> } }).orientation;
        await orientation?.lock?.('landscape').catch(() => {});
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // ignore if fullscreen or orientation lock is restricted
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
      if (e.matches && canvasShakeWrapRef.current) {
        canvasShakeWrapRef.current.style.transform = '';
      }
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Initialize engine once for the active game session
  useEffect(() => {
    if (!canvasRef.current) return;
    setActiveDialogue(null);
    setActiveCutscene(null);
    const engine = new PirateRebornEngine(
      canvasRef.current,
      settings,
      saveData,
      {
        onHudUpdate: (nextHud) => {
          latestHudRef.current = nextHud;
          skillVisualRef.current = {
            dash: {
              cooldown: nextHud.dashCooldown,
              maxCooldown: nextHud.dashMaxCooldown,
              active: 0,
            },
            flame: {
              cooldown: nextHud.hollowFlameCooldown,
              maxCooldown: nextHud.hollowFlameMaxCooldown,
              active: nextHud.hollowFlameActive,
            },
            burst: {
              cooldown: nextHud.burstCooldown,
              maxCooldown: nextHud.burstMaxCooldown,
              active: nextHud.burstActive,
            },
            shadowForm: {
              cooldown: nextHud.shadowFormCooldown,
              maxCooldown: nextHud.shadowFormMaxCooldown,
              active: nextHud.shadowFormActive,
            },
            lastTs: performance.now(),
          };
          if (hudSyncRafRef.current === null) {
            hudSyncRafRef.current = requestAnimationFrame(() => {
              hudSyncRafRef.current = null;
              setHud(latestHudRef.current);
            });
          }
        },
        onDialogueTrigger: (lines) => {
          onDialogueAppend(lines);
          setActiveDialogue(lines);
        },
        onCutsceneTrigger: (scene) => {
          onDialogueAppend(scene.lines);
          setActiveCutscene(scene);
        },
        onStoryToast: (lines) => {
          onDialogueAppend(lines);
        },
        onWeatherStep: (wCtx) => {
          stepAstravalWeather(wCtx, weatherStateRef.current);
        },
        onScreenShake: (sx, sy) => {
          const el = canvasShakeWrapRef.current;
          if (!el) return;
          if (prefersReducedMotionRef.current || (sx === 0 && sy === 0)) {
            el.style.transform = '';
            return;
          }
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        },
        onWeaponImpact: (event) => {
          if (prefersReducedMotionRef.current) return;
          const ic = impactCanvasRef.current;
          if (!ic) return;
          const rect = ic.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const targetW = Math.round(rect.width * dpr);
          const targetH = Math.round(rect.height * dpr);
          if (ic.width !== targetW || ic.height !== targetH) {
            ic.width = targetW;
            ic.height = targetH;
          }
          spawnWeaponImpactParticles(
            impactParticlesRef.current,
            event,
            rect.width,
            rect.height,
            useCoverViewportRef.current,
            graphicsRef.current
          );
          if (impactParticlesRef.current.length > 140) {
            impactParticlesRef.current.splice(0, impactParticlesRef.current.length - 140);
          }

          if (impactRafRef.current === null) {
            impactLastTsRef.current = performance.now();
            const tickImpact = (now: number) => {
              const dt = Math.min(0.04, Math.max(0.001, (now - impactLastTsRef.current) / 1000));
              impactLastTsRef.current = now;
              const canvasEl = impactCanvasRef.current;
              const ctx = canvasEl?.getContext('2d');
              const pool = impactParticlesRef.current;

              if (!canvasEl || !ctx || pool.length === 0) {
                if (ctx && canvasEl) {
                  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
                }
                impactRafRef.current = null;
                return;
              }

              const curDpr = Math.min(2, window.devicePixelRatio || 1);
              ctx.setTransform(curDpr, 0, 0, curDpr, 0, 0);
              ctx.clearRect(0, 0, canvasEl.width / curDpr, canvasEl.height / curDpr);

              for (let i = pool.length - 1; i >= 0; i--) {
                const p = pool[i];
                p.life -= dt;
                if (p.life <= 0) {
                  pool.splice(i, 1);
                  continue;
                }
                const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
                p.vx *= Math.max(0, 1 - p.drag * dt);
                p.vy = p.vy * Math.max(0, 1 - p.drag * dt) + p.gravity * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.angle += p.spin * dt;

                ctx.save();
                ctx.globalAlpha = alpha;

                if (p.kind === 'ring') {
                  const progress = 1 - alpha;
                  const radius = 6 + progress * p.size;
                  ctx.strokeStyle = p.color;
                  ctx.lineWidth = Math.max(1.2, 3.2 * alpha);
                  ctx.beginPath();
                  ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
                  ctx.stroke();
                } else if (p.kind === 'slash') {
                  ctx.translate(p.x, p.y);
                  ctx.rotate(p.angle);
                  ctx.strokeStyle = p.color;
                  ctx.lineCap = 'round';
                  ctx.lineWidth = Math.max(2, 6 * alpha);
                  ctx.beginPath();
                  ctx.moveTo(-p.size * 0.55, 0);
                  ctx.lineTo(p.size * 0.55, 0);
                  ctx.stroke();
                  if (p.secondary) {
                    ctx.strokeStyle = p.secondary;
                    ctx.lineWidth = Math.max(1, 2.5 * alpha);
                    ctx.beginPath();
                    ctx.moveTo(-p.size * 0.4, 0);
                    ctx.lineTo(p.size * 0.4, 0);
                    ctx.stroke();
                  }
                } else if (p.kind === 'shard') {
                  ctx.translate(p.x, p.y);
                  ctx.rotate(p.angle);
                  ctx.fillStyle = p.color;
                  ctx.fillRect(-p.size * 0.7, -p.size * 0.45, p.size * 1.4, p.size * 0.9);
                } else {
                  const tailX = p.x - p.vx * 0.032;
                  const tailY = p.y - p.vy * 0.032;
                  ctx.strokeStyle = p.color;
                  ctx.lineCap = 'round';
                  ctx.lineWidth = Math.max(1.2, p.size * alpha);
                  ctx.beginPath();
                  ctx.moveTo(tailX, tailY);
                  ctx.lineTo(p.x, p.y);
                  ctx.stroke();
                }

                ctx.restore();
              }

              if (pool.length > 0) {
                impactRafRef.current = requestAnimationFrame(tickImpact);
              } else {
                impactRafRef.current = null;
              }
            };
            impactRafRef.current = requestAnimationFrame(tickImpact);
          }
        },
        onAchievementUnlock: (ach) => {
          setAchievementToast(ach);
          if (achievementToastTimerRef.current !== null) {
            window.clearTimeout(achievementToastTimerRef.current);
          }
          achievementToastTimerRef.current = window.setTimeout(() => {
            setAchievementToast(null);
          }, 4200);
        },
        onPauseRequest: () => {
          onScreenStateChange('PAUSED');
        },
        onScreenStateChange,
        onSaveUpdate,
      },
      PLAYER_MOVEMENT_PHYSICS,
      ENEMY_STATE_MACHINE_CONFIG,
      BREAKABLE_BEHAVIOR_CONFIG,
      COMBO_COMBAT_CONFIG
    );
    engineRef.current = engine;
    engine.setDevCheats(devCheats);
    onRegisterDevRunner((action) => {
      if (action.type === 'warp_level') {
        setActiveCutscene(null);
        setActiveDialogue(null);
      }
      engine.runDevAction(action);
    });
    if (startConfig.mode === 'boss_rush') {
      engine.startBossRush(0);
    } else {
      engine.startLevel(startConfig.levelIndex, startConfig.fromCheckpoint);
    }
    engine.startLoop();

    return () => {
      onRegisterDevRunner(null);
      if (hudSyncRafRef.current !== null) {
        cancelAnimationFrame(hudSyncRafRef.current);
        hudSyncRafRef.current = null;
      }
      if (impactRafRef.current !== null) {
        cancelAnimationFrame(impactRafRef.current);
        impactRafRef.current = null;
      }
      if (achievementToastTimerRef.current !== null) {
        window.clearTimeout(achievementToastTimerRef.current);
        achievementToastTimerRef.current = null;
      }
      impactParticlesRef.current = [];
      if (canvasShakeWrapRef.current) {
        canvasShakeWrapRef.current.style.transform = '';
      }
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startConfig.nonce]);

  // Synchronize all Active Skills (Dash, Hollow Flame, Energy Burst, Shadow Form) bars, glows, and cooldowns at 60fps via rAF
  useEffect(() => {
    skillVisualRef.current.lastTs = performance.now();
    let rafId: number | null = null;
    const isActiveGameplay = screenState === 'PLAYING' && !activeDialogue && !activeCutscene && !upgradesOpen;
    const skillIds: ActiveSkillId[] = ['dash', 'flame', 'burst', 'shadowForm'];

    const syncSkillHud = (now: number) => {
      const sv = skillVisualRef.current;
      const dt = Math.min(0.05, Math.max(0, (now - sv.lastTs) / 1000));
      sv.lastTs = now;

      for (const id of skillIds) {
        const st = sv[id];
        if (isActiveGameplay) {
          if (st.cooldown > 0) st.cooldown = Math.max(0, st.cooldown - dt);
          if (st.active > 0) st.active = Math.max(0, st.active - dt);
        }

        const safeMax = Math.max(0.01, st.maxCooldown);
        const readyPct =
          st.cooldown <= 0 ? 100 : Math.max(0, Math.min(100, ((safeMax - st.cooldown) / safeMax) * 100));
        const sweepPct = st.cooldown <= 0 ? 0 : Math.max(0, Math.min(100, (st.cooldown / safeMax) * 100));

        const sweepEl = skillSweepRefs.current[id];
        if (sweepEl) {
          sweepEl.style.height = `${sweepPct.toFixed(1)}%`;
        }

        const barEl = skillBarRefs.current[id];
        if (barEl) {
          barEl.style.width = `${readyPct.toFixed(1)}%`;
        }

        const statusEl = skillStatusRefs.current[id];
        if (statusEl) {
          statusEl.textContent =
            st.active > 0
              ? s.skillActive
              : st.cooldown <= 0
              ? s.flameReady
              : `${st.cooldown.toFixed(1)}s`;
        }

        const slotEl = skillSlotRefs.current[id];
        if (slotEl) {
          slotEl.style.boxShadow =
            st.active > 0
              ? id === 'burst'
                ? '0 0 14px rgba(255, 107, 139, 0.7)'
                : '0 0 14px rgba(192, 132, 252, 0.7)'
              : 'none';
          slotEl.style.opacity = st.cooldown > 0 && st.active <= 0 ? '0.82' : '1';
        }
      }

      // Sync top-left Hollow Flame gauge
      const fv = sv.flame;
      const flamePct =
        fv.cooldown <= 0
          ? 100
          : Math.max(0, Math.min(100, ((fv.maxCooldown - fv.cooldown) / Math.max(0.01, fv.maxCooldown)) * 100));

      if (flameBarRef.current) {
        flameBarRef.current.style.width = `${flamePct.toFixed(1)}%`;
        flameBarRef.current.style.backgroundColor = fv.active > 0 ? '#C084FC' : '#8D6CE8';
        flameBarRef.current.style.boxShadow =
          fv.active > 0 ? '0 0 10px rgba(192, 132, 252, 0.85)' : 'none';
      }

      if (flameTextRef.current) {
        flameTextRef.current.textContent =
          fv.cooldown <= 0 ? s.flameReady : `${fv.cooldown.toFixed(1)}s`;
      }

      if (flameIconWrapRef.current) {
        flameIconWrapRef.current.style.filter =
          fv.active > 0 ? 'drop-shadow(0 0 6px rgba(192, 132, 252, 0.95))' : 'none';
      }

      if (isActiveGameplay) {
        rafId = requestAnimationFrame(syncSkillHud);
      }
    };

    rafId = requestAnimationFrame(syncSkillHud);
    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [screenState, activeDialogue, activeCutscene, upgradesOpen, s.flameReady, s.skillActive]);

  // Sync settings & dev cheats to running engine
  useEffect(() => {
    engineRef.current?.updateSettings(settings);
  }, [settings]);

  useEffect(() => {
    engineRef.current?.setDevCheats(devCheats);
  }, [devCheats]);

  // Sync pause state
  useEffect(() => {
    engineRef.current?.setPaused(screenState !== 'PLAYING' || upgradesOpen || touchEditorOpen);
  }, [screenState, upgradesOpen, touchEditorOpen]);

  // Escape & Upgrade ('U') key toggles
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (upgradesOpen) {
          setUpgradesOpen(false);
        } else if (screenState === 'PLAYING' && !activeDialogue && !activeCutscene) {
          onScreenStateChange('PAUSED');
        } else if (screenState === 'PAUSED') {
          onScreenStateChange('PLAYING');
        }
      } else if (e.code === 'KeyU' && !e.repeat && !activeDialogue && !activeCutscene && screenState === 'PLAYING') {
        setUpgradesOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screenState, activeDialogue, activeCutscene, upgradesOpen, onScreenStateChange]);

  const handleFinishDialogue = () => {
    setActiveDialogue(null);
    engineRef.current?.notifyDialogueClosed();
  };

  const handleFinishCutscene = () => {
    setActiveCutscene(null);
    engineRef.current?.notifyDialogueClosed();
  };

  const handleRestartCheckpoint = () => {
    setUpgradesOpen(false);
    engineRef.current?.respawnAtCheckpoint(true);
    onScreenStateChange('PLAYING');
  };

  const handleRestartStage = () => {
    setUpgradesOpen(false);
    engineRef.current?.startLevel(hud.levelIndex, false);
    onScreenStateChange('PLAYING');
  };

  const handlePurchaseUpgrade = (key: keyof PlayerUpgrades) => {
    const currentLv = upgrades[key];
    if (currentLv >= UPGRADE_COSTS.length) return;
    const cost = UPGRADE_COSTS[currentLv];
    const currentCoins = hud.coins;
    if (currentCoins < cost) return;

    const nextUpgrades: PlayerUpgrades = {
      ...upgrades,
      [key]: currentLv + 1,
    };
    const nextSave: SaveData = {
      ...saveData,
      coins: currentCoins - cost,
      upgrades: nextUpgrades,
    };
    onSaveUpdate(nextSave);
    engineRef.current?.applyUpgrades(nextSave);
  };

  const POTION_COST = 12;
  const MAX_POTIONS = 5;
  const handleBuyPotion = () => {
    const curPotions = saveData.potions ?? 0;
    if (curPotions >= MAX_POTIONS || hud.coins < POTION_COST) return;
    const nextSave: SaveData = {
      ...saveData,
      coins: hud.coins - POTION_COST,
      potions: curPotions + 1,
    };
    onSaveUpdate(nextSave);
    engineRef.current?.applyUpgrades(nextSave);
  };

  const handleWeaponAction = (weaponId: WeaponId, cost: number) => {
    const unlocked = saveData.unlockedWeapons ?? ['rook_cutlass'];
    if (unlocked.includes(weaponId)) {
      const nextSave: SaveData = { ...saveData, equippedWeapon: weaponId };
      onSaveUpdate(nextSave);
      engineRef.current?.equipWeapon(weaponId);
      return;
    }
    if (hud.coins < cost) return;
    const nextSave: SaveData = {
      ...saveData,
      coins: hud.coins - cost,
      unlockedWeapons: [...unlocked, weaponId],
      equippedWeapon: weaponId,
    };
    onSaveUpdate(nextSave);
    engineRef.current?.applyUpgrades(nextSave);
  };

  const showTouch = settings.touchControls !== 'off';

  const hpPct = Math.max(0, Math.min(100, Math.round((hud.hp / hud.maxHp) * 100)));
  const comboScale = Math.min(1.42, 1 + Math.min(10, Math.max(0, hud.comboHits - 1)) * 0.045);
  const comboTierBorder =
    hud.comboHits >= 8
      ? 'border-[#F0CF7B]/90'
      : hud.comboHits >= 5
      ? 'border-[#8D6CE8]/90'
      : 'border-[#C7385B]/85';
  const comboTierText =
    hud.comboHits >= 8
      ? 'text-[#F0CF7B]'
      : hud.comboHits >= 5
      ? 'text-[#D8B4FE]'
      : 'text-[#FF6B8B]';

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="relative w-full h-full bg-[#09080D] overflow-hidden select-none"
    >
      {/* ZONE 1: Full-Screen Edge-to-Edge Playfield Theater (eFootball-style Mobile Fullscreen) */}
      <div className="absolute inset-0 bg-[#050408] overflow-hidden">
        <div
          ref={canvasShakeWrapRef}
          className="relative w-full h-full bg-[#09080D] will-change-transform"
        >
          <canvas
            ref={canvasRef}
            className={`pixel-canvas w-full h-full block ${
              useCoverViewport ? 'object-cover' : 'object-contain'
            }`}
          />
          <AtmosphericParticles quality={settings.graphics} variant="gameplay" />
          <canvas
            ref={impactCanvasRef}
            className="pointer-events-none absolute inset-0 w-full h-full z-15 block"
          />
          {hud.shadowFormActive > 0 && (
            <div className="pointer-events-none absolute inset-0 border-4 border-[#6E4BB8]/70 shadow-[inset_0_0_60px_rgba(42,24,78,0.8)] transition-opacity" />
          )}
        </div>
      </div>

      {/* ZONE 2: Floating Translucent Top HUD Overlay */}
      <header className="pointer-events-none absolute top-0 inset-x-0 z-20 px-2.5 pt-2 sm:px-4 sm:pt-2.5 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          {/* Translucent Player Status Panel (Stage + HP + Flame + Coins + Potions) */}
          <div className="pointer-events-auto bg-[#09080D]/62 backdrop-blur-[3px] border border-[#493477]/55 rounded-lg px-2.5 py-1.5 w-[225px] sm:w-[290px] shadow-[0_6px_20px_rgba(0,0,0,0.45)] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] sm:text-[11px] font-bold text-[#EAE6F3] truncate flex items-center gap-1.5">
                {hud.bossRush?.active && (
                  <span className="font-mono-num text-[#FF6B8B] shrink-0">
                    BR {hud.bossRush.round + 1}/{hud.bossRush.totalRounds} ·
                  </span>
                )}
                <span className="truncate">{lang === 'ar' ? hud.levelTitleAr : hud.levelTitleEn}</span>
              </div>
              <div className="shrink-0 flex items-center gap-2 text-[11px]">
                {hud.gamepadConnected && (
                  <span title={s.gamepadConnected} className="text-[#A3F0E7]">
                    <Gamepad2 className="w-3.5 h-3.5" />
                  </span>
                )}
                <span className="flex items-center gap-0.5 text-[#A3F0E7]" title={s.potionsLabel}>
                  <HeartPulse className="w-3 h-3" />
                  <span className="font-mono-num font-bold">{hud.potions}</span>
                </span>
                <span className="flex items-center gap-0.5 text-[#F0CF7B]">
                  <Coins className="w-3 h-3" />
                  <span className="font-mono-num font-bold">{hud.coins}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[9px] mb-0.5">
                  <span className="flex items-center gap-1 font-bold text-[#EAE6F3]">
                    <Heart className="w-2.5 h-2.5 text-[#C7385B] fill-[#C7385B]" />
                    <span>{s.hpLabel}</span>
                  </span>
                  <span className="font-mono-num text-[#EAE6F3]">
                    {hud.hp}/{hud.maxHp}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#171321]/90 rounded-sm overflow-hidden border border-[#493477]/50">
                  <div
                    className="h-full bg-[#B83254] transition-all duration-150"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>

              <div className="w-16 sm:w-20 shrink-0">
                <div className="flex items-center justify-between text-[9px] mb-0.5">
                  <span ref={flameIconWrapRef} className="flex items-center gap-0.5 text-[#A7A2B5]">
                    <Flame className="w-2.5 h-2.5 text-[#8D6CE8]" />
                  </span>
                  <span ref={flameTextRef} className="font-mono-num text-[#D8B4FE]" />
                </div>
                <div className="w-full h-1.5 bg-[#171321]/90 rounded-sm overflow-hidden">
                  <div
                    ref={flameBarRef}
                    className="h-full bg-[#8D6CE8] will-change-[width]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Floating Action Buttons Cluster */}
          <div className="pointer-events-auto flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleFullscreen}
              title={isFullscreen ? s.fullscreenExit : s.fullscreenEnter}
              aria-label={isFullscreen ? s.fullscreenExit : s.fullscreenEnter}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#493477]/75 bg-[#09080D]/62 backdrop-blur-[3px] text-[#EAE6F3] hover:border-[#F0CF7B] cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4 text-[#F0CF7B]" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenDevMenu}
              title={s.devMenuTitle}
              aria-label={s.devMenuTitle}
              className={`w-9 h-9 flex items-center justify-center rounded-lg border backdrop-blur-[3px] cursor-pointer ${
                devUnlocked
                  ? 'border-[#8D6CE8]/85 bg-[#241D35]/75 text-[#D8B4FE] hover:bg-[#31264A]'
                  : 'border-[#493477]/75 bg-[#09080D]/62 text-[#A7A2B5] hover:text-[#D8B4FE] hover:border-[#8D6CE8]'
              }`}
            >
              <Terminal className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setUpgradesOpen(true)}
              title={s.upgradesButton}
              aria-label={s.upgradesButton}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#F0CF7B]/75 bg-[#09080D]/62 backdrop-blur-[3px] text-[#F0CF7B] hover:bg-[#29203D] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenArchive('inventory')}
              title={s.inventoryAndLore}
              aria-label={s.inventoryAndLore}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#493477]/70 bg-[#09080D]/62 backdrop-blur-[3px] text-[#EAE6F3] hover:border-[#A7A2B5] cursor-pointer"
            >
              <Backpack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenArchive('history')}
              title={s.dialogueHistory}
              aria-label={s.dialogueHistory}
              className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg border border-[#493477]/70 bg-[#09080D]/62 backdrop-blur-[3px] text-[#EAE6F3] hover:border-[#A7A2B5] cursor-pointer"
            >
              <ScrollText className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title={s.muteAll}
              aria-label={s.muteAll}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#493477]/70 bg-[#09080D]/62 backdrop-blur-[3px] text-[#EAE6F3] hover:border-[#A7A2B5] cursor-pointer"
            >
              {settings.muted ? <VolumeX className="w-4 h-4 text-[#C7385B]" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onScreenStateChange('PAUSED')}
              title={s.pausedTitle}
              aria-label={s.pausedTitle}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-[#711E36] bg-[#711E36]/65 backdrop-blur-[3px] text-[#EAE6F3] hover:bg-[#711E36] cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Floating Boss Health Bar (centered directly beneath top row during boss fights) */}
        {hud.boss && hud.boss.active && (
          <div className="mx-auto w-full max-w-[420px] bg-[#09080D]/72 backdrop-blur-[3px] border border-[#711E36]/85 rounded-lg px-2.5 py-1.5 shadow-[0_6px_24px_rgba(0,0,0,0.6)]">
            <div className="w-full flex items-center justify-between text-[11px] mb-1 gap-2">
              <span className="font-display-ar font-bold text-[#F0CF7B] truncate flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[#C7385B] shrink-0" />
                <span className="truncate">{lang === 'ar' ? hud.boss.nameAr : hud.boss.nameEn}</span>
              </span>
              <span className="font-mono-num text-[#FF6B8B] font-bold shrink-0">
                {hud.boss.hp}/{hud.boss.maxHp}
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#171321] rounded-sm overflow-hidden border border-[#711E36]/60">
              <div
                className="h-full bg-[#B83254] transition-all duration-150"
                style={{ width: `${Math.max(0, (hud.boss.hp / hud.boss.maxHp) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {/* Animated Visual On-Screen Combo Counter UI (floats cleanly below top-end buttons) */}
      {hud.comboHits >= 1 && screenState === 'PLAYING' && !activeDialogue && !activeCutscene && (
        <div
          className="pointer-events-none absolute top-14 end-3 sm:end-4 z-20 transition-transform duration-150"
          style={{
            transform: `scale(${comboScale})`,
            transformOrigin: lang === 'ar' ? 'top left' : 'top right',
          }}
        >
          <div
            key={hud.comboHits}
            className={`animate-pr-combo-pop bg-[#09080D]/75 backdrop-blur-[2px] border ${comboTierBorder} rounded-md px-2.5 py-1.5 shadow-[0_4px_18px_rgba(113,30,54,0.55)] min-w-[92px]`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className={`font-mono-num font-black text-lg leading-none ${comboTierText}`}>
                x{hud.comboHits}
              </span>
              <span className="text-[10px] font-bold text-[#EAE6F3]">
                {s.comboHitsUnit}
              </span>
            </div>

            {hud.comboHits >= 2 && (
              <div className="text-[9px] font-extrabold text-[#F0CF7B] tracking-wide mt-0.5">
                {hud.comboHits >= 8
                  ? s.comboRankAbyssal
                  : hud.comboHits >= 5
                  ? s.comboRankFierce
                  : s.comboRankSwift}
              </div>
            )}

            <div className="flex items-center gap-1 mt-1">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`h-1 flex-1 rounded-xs ${
                    step <= hud.comboStep
                      ? step === 4
                        ? 'bg-[#F0CF7B]'
                        : 'bg-[#FF6B8B]'
                      : 'bg-[#29203D]'
                  }`}
                />
              ))}
            </div>

            <div className="w-full h-0.5 bg-[#171321] mt-1 overflow-hidden">
              <div
                className="h-full bg-[#C7385B]"
                style={{
                  width: `${Math.max(0, Math.min(100, (hud.comboTimer / 2.4) * 100))}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Transient Story / Interactable Prompts tucked neatly above Bottom Thumb Zone */}
      {(hud.checkpointNoticeTimer > 0 || (hud.nearInteractable && !activeDialogue && !activeCutscene)) && (
        <div className="pointer-events-none absolute bottom-28 sm:bottom-32 left-1/2 -translate-x-1/2 z-20 w-[min(90%,420px)] flex flex-col items-center gap-1">
          {hud.checkpointNoticeTimer > 0 && (
            <div className="w-full text-center px-3 py-1.5 rounded-lg bg-[#171321]/85 backdrop-blur-[2px] border border-[#8D6CE8] text-[11px] font-semibold text-[#EAE6F3] leading-snug shadow-[0_6px_20px_rgba(73,52,119,0.4)]">
              {lang === 'ar' ? hud.checkpointMessageAr : hud.checkpointMessageEn}
            </div>
          )}
          {hud.nearInteractable && !activeDialogue && !activeCutscene && (
            <div className="px-3 py-1 rounded-lg bg-[#09080D]/85 backdrop-blur-[2px] border border-[#F0CF7B]/75 text-[11px] font-bold text-[#F0CF7B]">
              {lang === 'ar' ? hud.nearInteractable.labelAr : hud.nearInteractable.labelEn}
            </div>
          )}
        </div>
      )}

      {/* Achievement Unlocked Floating Toast */}
      {achievementToast && (
        <div className="pointer-events-none fixed top-14 left-1/2 -translate-x-1/2 z-50 w-[min(92%,340px)] bg-[#171321]/95 border border-[#F0CF7B]/85 rounded-xl px-3.5 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.8)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded bg-[#4A3B18]/50 border border-[#F0CF7B] flex items-center justify-center text-[#F0CF7B] shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-[#F0CF7B]">{s.achievementUnlockedToast}</div>
              <div className="text-xs font-bold text-[#EAE6F3] truncate">
                {lang === 'ar' ? achievementToast.titleAr : achievementToast.titleEn}
              </div>
            </div>
          </div>
          <span className="font-mono-num text-xs font-bold text-[#F0CF7B] shrink-0">
            +{achievementToast.rewardCoins}
          </span>
        </div>
      )}

      {/* Portrait Mobile Landscape Recommendation Banner */}
      {isPortraitMobile && !portraitHintDismissed && screenState === 'PLAYING' && !touchEditorOpen && (
        <div className="pointer-events-auto absolute top-14 left-1/2 -translate-x-1/2 z-30 w-[min(92%,360px)] bg-[#171321]/92 border border-[#8D6CE8]/80 rounded-xl px-3 py-2 shadow-[0_8px_28px_rgba(0,0,0,0.75)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-4 h-4 text-[#A3F0E7] rotate-90 shrink-0" />
            <span className="text-[11px] text-[#EAE6F3] leading-snug">{s.rotateLandscapeHint}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="px-2.5 py-1 rounded bg-[#711E36] text-[#EAE6F3] text-[10px] font-bold cursor-pointer"
            >
              {s.rotateLandscapeBtn}
            </button>
            <button
              type="button"
              onClick={() => setPortraitHintDismissed(true)}
              aria-label={s.close}
              className="w-7 h-7 flex items-center justify-center rounded text-[#A7A2B5] hover:text-[#EAE6F3] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ZONE 3: Floating Translucent Touch Controls OR Floating Desktop Skill Bar */}
      {(showTouch || touchEditorOpen) && screenState === 'PLAYING' && !activeDialogue && !activeCutscene && !upgradesOpen && engineRef.current && (
        <TouchControls
          touchRef={engineRef.current.touchInput}
          scale={settings.touchScale}
          offsets={settings.touchOffsets}
          editMode={touchEditorOpen}
          nearLadder={hud.nearLadder}
          nearInteractable={Boolean(hud.nearInteractable)}
          dashReady={hud.dashCooldown <= 0}
          flameReady={hud.hollowFlameCooldown <= 0}
          burstReady={hud.burstCooldown <= 0}
          shadowFormReady={hud.shadowFormCooldown <= 0}
          parryReady={hud.parryCooldown <= 0}
          parryActive={hud.parryActive > 0}
          potions={hud.potions}
          lang={lang}
          onOffsetsChange={(nextOffsets: TouchHudOffsets) =>
            onUpdateSettings({ ...settings, touchOffsets: nextOffsets })
          }
          onResetOffsets={() =>
            onUpdateSettings({
              ...settings,
              touchOffsets: { dpadX: 0, dpadY: 0, actionsX: 0, actionsY: 0 },
            })
          }
          onExitEdit={onCloseTouchEditor}
        />
      )}

      {!showTouch && !touchEditorOpen && screenState === 'PLAYING' && !activeDialogue && !activeCutscene && !upgradesOpen && (
        <div className="pointer-events-none absolute bottom-3 inset-x-0 z-20 flex justify-center px-3">
          <div className="pointer-events-auto flex items-center gap-1.5 w-full max-w-[680px] bg-[#09080D]/62 backdrop-blur-[3px] border border-[#493477]/55 rounded-xl p-1.5">
            <div className="grid grid-cols-4 gap-1.5 flex-1">
              {(
                [
                  {
                    id: 'dash' as ActiveSkillId,
                    name: s.skillDashName,
                    keyHint: 'Shift',
                    Icon: Wind,
                    borderClass: 'border-[#5BA39E]/75 hover:border-[#A3F0E7]',
                    iconColor: 'text-[#A3F0E7]',
                    barColor: 'bg-[#5BA39E]',
                  },
                  {
                    id: 'flame' as ActiveSkillId,
                    name: s.skillFlameName,
                    keyHint: 'Q',
                    Icon: Flame,
                    borderClass: 'border-[#8D6CE8]/80 hover:border-[#D8B4FE]',
                    iconColor: 'text-[#D8B4FE]',
                    barColor: 'bg-[#8D6CE8]',
                  },
                  {
                    id: 'burst' as ActiveSkillId,
                    name: s.skillBurstName,
                    keyHint: 'R',
                    Icon: Zap,
                    borderClass: 'border-[#C7385B]/85 hover:border-[#FF6B8B]',
                    iconColor: 'text-[#FF6B8B]',
                    barColor: 'bg-[#C7385B]',
                  },
                  {
                    id: 'shadowForm' as ActiveSkillId,
                    name: s.skillShadowFormName,
                    keyHint: 'T',
                    Icon: Moon,
                    borderClass: 'border-[#6E4BB8]/85 hover:border-[#D8B4FE]',
                    iconColor: 'text-[#D8B4FE]',
                    barColor: 'bg-[#6E4BB8]',
                  },
                ] as const
              ).map((sk) => {
                const Icon = sk.Icon;
                return (
                  <button
                    key={sk.id}
                    ref={(el) => {
                      skillSlotRefs.current[sk.id] = el;
                    }}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      engineRef.current?.triggerActiveSkill(sk.id);
                    }}
                    className={`relative overflow-hidden flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#171321]/85 border ${sk.borderClass} text-[#EAE6F3] transition-transform active:scale-95 cursor-pointer`}
                  >
                    <div
                      ref={(el) => {
                        skillSweepRefs.current[sk.id] = el;
                      }}
                      className="absolute inset-x-0 bottom-0 bg-[#09080D]/70 pointer-events-none"
                      style={{ height: '0%' }}
                    />
                    <span className={`relative z-10 w-6 h-6 rounded bg-[#09080D]/90 border border-[#493477]/60 flex items-center justify-center shrink-0 ${sk.iconColor}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="relative z-10 flex-1 min-w-0 text-start">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold truncate">{sk.name}</span>
                        <span className="font-mono-num text-[9px] text-[#A7A2B5] shrink-0">
                          {sk.keyHint}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <div className="flex-1 h-1 bg-[#09080D] rounded-xs overflow-hidden">
                          <div
                            ref={(el) => {
                              skillBarRefs.current[sk.id] = el;
                            }}
                            className={`h-full ${sk.barColor} will-change-[width]`}
                            style={{ width: '100%' }}
                          />
                        </div>
                        <span
                          ref={(el) => {
                            skillStatusRefs.current[sk.id] = el;
                          }}
                          className="font-mono-num text-[9px] text-[#EAE6F3] min-w-[24px] text-end"
                        >
                          {s.flameReady}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Parry & Quick Potion Utility Pair */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                engineRef.current?.triggerParry();
              }}
              className={`px-2.5 py-1.5 rounded-lg bg-[#171321]/85 border flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0 ${
                hud.parryActive > 0
                  ? 'border-[#F0CF7B] text-[#F7DC88]'
                  : hud.parryCooldown <= 0
                  ? 'border-[#F0CF7B]/70 text-[#EAE6F3]'
                  : 'border-[#493477]/50 text-[#A7A2B5] opacity-60'
              }`}
              title={`${s.parryName} [G]`}
            >
              <Shield className="w-3.5 h-3.5 text-[#F0CF7B]" />
              <span className="font-mono-num text-[10px]">G</span>
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.currentTarget.blur();
                engineRef.current?.useQuickPotion();
              }}
              className={`px-2.5 py-1.5 rounded-lg bg-[#171321]/85 border flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0 ${
                hud.potions > 0
                  ? 'border-[#A3F0E7]/75 text-[#A3F0E7]'
                  : 'border-[#493477]/50 text-[#A7A2B5] opacity-55'
              }`}
              title={`${s.potionName} [H]`}
            >
              <HeartPulse className="w-3.5 h-3.5" />
              <span className="font-mono-num text-[10px]">{hud.potions} · H</span>
            </button>
          </div>
        </div>
      )}

      {/* Cinematic Letterboxed Cutscene Theater */}
      {activeCutscene && (
        <CutsceneOverlay scene={activeCutscene} lang={lang} onFinish={handleFinishCutscene} />
      )}

      {/* Written Dialogue Box */}
      {activeDialogue && !activeCutscene && (
        <DialogueBox lines={activeDialogue} lang={lang} onFinish={handleFinishDialogue} />
      )}

      {/* COMPACT ABILITY UPGRADES & ARSENAL MODAL WITH EXPLICIT EXIT BUTTON */}
      {upgradesOpen && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-[#09080D]/85 p-3"
          onClick={() => setUpgradesOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] max-h-[92dvh] overflow-y-auto pr-scroll bg-[#171321] border border-[#F0CF7B]/75 rounded p-3.5 space-y-2.5 shadow-[0_0_40px_rgba(0,0,0,0.92)]"
          >
            <div className="flex items-center justify-between border-b border-[#493477]/60 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F0CF7B]" />
                <h2 className="font-display-ar font-bold text-base text-[#EAE6F3]">
                  {upgradeTab === 'upgrades' ? s.upgradesTitle : s.arsenalTab}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#09080D] border border-[#F0CF7B]/40 text-xs text-[#F0CF7B] font-mono-num font-bold">
                  <Coins className="w-3 h-3" />
                  <span>{hud.coins}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setUpgradesOpen(false)}
                  aria-label={s.exitUpgrades}
                  className="w-8 h-8 flex items-center justify-center rounded border border-[#493477] text-[#A7A2B5] hover:text-[#EAE6F3] hover:border-[#C7385B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Upgrades vs Arsenal Tabs */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setUpgradeTab('upgrades')}
                className={`flex-1 py-1.5 rounded text-xs font-bold cursor-pointer transition-colors ${
                  upgradeTab === 'upgrades'
                    ? 'bg-[#711E36] text-[#EAE6F3]'
                    : 'bg-[#09080D] text-[#A7A2B5] hover:text-[#EAE6F3]'
                }`}
              >
                {s.upgradesTab}
              </button>
              <button
                type="button"
                onClick={() => setUpgradeTab('arsenal')}
                className={`flex-1 py-1.5 rounded text-xs font-bold cursor-pointer transition-colors ${
                  upgradeTab === 'arsenal'
                    ? 'bg-[#711E36] text-[#EAE6F3]'
                    : 'bg-[#09080D] text-[#A7A2B5] hover:text-[#EAE6F3]'
                }`}
              >
                {s.arsenalTab}
              </button>
            </div>

            {upgradeTab === 'upgrades' ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {UPGRADE_DEFS.map((u) => {
                    const lv = upgrades[u.key];
                    const isMax = lv >= UPGRADE_COSTS.length;
                    const cost = isMax ? 0 : UPGRADE_COSTS[lv];
                    const canAfford = !isMax && hud.coins >= cost;
                    const Icon =
                      u.key === 'bladeLevel'
                        ? Sword
                        : u.key === 'vitalityLevel'
                        ? Heart
                        : u.key === 'flameLevel'
                        ? Flame
                        : Wind;

                    return (
                      <div
                        key={u.key}
                        className="bg-[#09080D]/85 border border-[#493477]/70 rounded p-2.5 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className={`flex items-center gap-1 font-bold text-xs truncate ${u.accent}`}>
                              <Icon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{lang === 'ar' ? u.titleAr : u.titleEn}</span>
                            </span>
                            <span className="font-mono-num text-[10px] text-[#A7A2B5] shrink-0">
                              {lv}/{UPGRADE_COSTS.length}
                            </span>
                          </div>
                          <div className="text-[10px] font-medium text-[#A7A2B5] leading-tight">
                            {lang === 'ar' ? u.bonusAr : u.bonusEn}
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-1 border-t border-[#493477]/35">
                          <div className="flex items-center gap-1">
                            {UPGRADE_COSTS.map((_, idx) => (
                              <span
                                key={idx}
                                className={`h-1 flex-1 rounded-xs ${
                                  idx < lv ? 'bg-[#F0CF7B]' : 'bg-[#29203D]'
                                }`}
                              />
                            ))}
                          </div>
                          {isMax ? (
                            <div className="w-full py-1 rounded bg-[#29203D] text-[#F0CF7B] text-[11px] font-bold text-center">
                              {s.upgradeMaxed}
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => handlePurchaseUpgrade(u.key)}
                              className={`w-full py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                                canAfford
                                  ? 'bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] cursor-pointer'
                                  : 'bg-[#171321] border border-[#493477]/40 text-[#A7A2B5]/60 cursor-not-allowed'
                              }`}
                            >
                              <span>{s.upgradeBuy}</span>
                              <span className="flex items-center gap-0.5 text-[#F0CF7B] font-mono-num">
                                <Coins className="w-3 h-3" />
                                {cost}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Healing Potion Purchase Row */}
                <div className="flex items-center justify-between gap-2 p-2.5 rounded bg-[#09080D]/85 border border-[#A3F0E7]/45">
                  <div className="flex items-center gap-2 min-w-0">
                    <HeartPulse className="w-4 h-4 text-[#A3F0E7] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#EAE6F3]">{s.potionName}</div>
                      <div className="text-[10px] text-[#A7A2B5] font-mono-num">
                        {s.potionsLabel}: {hud.potions}/{MAX_POTIONS}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={hud.potions >= MAX_POTIONS || hud.coins < POTION_COST}
                    onClick={handleBuyPotion}
                    className={`px-3 py-1.5 rounded text-[11px] font-bold flex items-center gap-1 shrink-0 ${
                      hud.potions < MAX_POTIONS && hud.coins >= POTION_COST
                        ? 'bg-[#493477] hover:bg-[#6E4BB8] text-[#EAE6F3] cursor-pointer'
                        : 'bg-[#171321] text-[#A7A2B5]/60 border border-[#493477]/35 cursor-not-allowed'
                    }`}
                  >
                    <span>{hud.potions >= MAX_POTIONS ? s.upgradeMaxed : s.buyPotion}</span>
                    {hud.potions < MAX_POTIONS && (
                      <span className="flex items-center gap-0.5 text-[#F0CF7B] font-mono-num">
                        <Coins className="w-3 h-3" />
                        {POTION_COST}
                      </span>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2">
                {WEAPONS_CATALOG.map((w) => {
                  const unlocked = (saveData.unlockedWeapons ?? ['rook_cutlass']).includes(w.id);
                  const equipped = (saveData.equippedWeapon ?? 'rook_cutlass') === w.id;
                  const canAfford = hud.coins >= w.cost;
                  return (
                    <div
                      key={w.id}
                      className={`p-2.5 rounded bg-[#09080D]/90 border flex items-center justify-between gap-2.5 ${
                        equipped ? 'border-[#F0CF7B]' : 'border-[#493477]/65'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: w.arcColor }}
                          />
                          <span className="text-xs font-bold text-[#EAE6F3] truncate">
                            {lang === 'ar' ? w.nameAr : w.nameEn}
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold text-[#A3F0E7]">
                          {lang === 'ar' ? w.statsAr : w.statsEn}
                        </div>
                        <p className="text-[10px] text-[#A7A2B5] leading-snug">
                          {lang === 'ar' ? w.descAr : w.descEn}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={equipped || (!unlocked && !canAfford)}
                        onClick={() => handleWeaponAction(w.id, w.cost)}
                        className={`px-3 py-1.5 rounded text-[11px] font-bold shrink-0 flex items-center gap-1 ${
                          equipped
                            ? 'bg-[#29203D] text-[#F0CF7B] cursor-default'
                            : unlocked
                            ? 'bg-[#493477] hover:bg-[#6E4BB8] text-[#EAE6F3] cursor-pointer'
                            : canAfford
                            ? 'bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] cursor-pointer'
                            : 'bg-[#171321] border border-[#493477]/40 text-[#A7A2B5]/60 cursor-not-allowed'
                        }`}
                      >
                        {equipped ? (
                          <span>{s.equippedLabel}</span>
                        ) : unlocked ? (
                          <span>{s.equipBtn}</span>
                        ) : (
                          <>
                            <span>{s.upgradeBuy}</span>
                            <span className="flex items-center gap-0.5 text-[#F0CF7B] font-mono-num">
                              <Coins className="w-3 h-3" />
                              {w.cost}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setUpgradesOpen(false)}
                className="px-4 py-2 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{s.exitUpgrades}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSED MODAL */}
      {screenState === 'PAUSED' && !upgradesOpen && !touchEditorOpen && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#09080D]/80 p-3">
          <div className="w-full max-w-[330px] max-h-[92dvh] overflow-y-auto pr-scroll bg-[#171321] border border-[#493477] rounded p-5 text-center space-y-2">
            <h2 className="font-display-ar font-bold text-xl text-[#EAE6F3] mb-2">{s.pausedTitle}</h2>
            <button
              type="button"
              onClick={() => onScreenStateChange('PLAYING')}
              className="w-full py-2.5 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] font-bold text-sm cursor-pointer"
            >
              {s.resume}
            </button>
            <button
              type="button"
              onClick={() => setUpgradesOpen(true)}
              className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#F0CF7B]/60 text-[#F0CF7B] text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{s.upgradesTitle}</span>
            </button>
            <button
              type="button"
              onClick={handleRestartCheckpoint}
              className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#493477] text-[#EAE6F3] text-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{s.restartCheckpoint}</span>
            </button>
            <button
              type="button"
              onClick={handleRestartStage}
              className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#493477]/60 text-[#A7A2B5] hover:text-[#EAE6F3] text-xs cursor-pointer"
            >
              {s.restartLevel}
            </button>
            <button
              type="button"
              onClick={() => onOpenArchive('bestiary')}
              className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#C7385B]/60 text-[#EAE6F3] text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
            >
              <Skull className="w-4 h-4 text-[#C7385B]" />
              <span>{s.bestiary}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenArchive('achievements')}
              className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#F0CF7B]/45 text-[#F0CF7B] text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>{s.achievementsTab}</span>
            </button>
            {showTouch && (
              <button
                type="button"
                onClick={() => {
                  onScreenStateChange('PLAYING');
                  onOpenTouchEditor();
                }}
                className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#A3F0E7]/50 text-[#A3F0E7] text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                <Move className="w-4 h-4" />
                <span>{s.editTouchLayout}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#493477]/60 text-[#A7A2B5] hover:text-[#EAE6F3] text-xs cursor-pointer flex items-center justify-center gap-2"
            >
              <Settings className="w-4 h-4" />
              <span>{s.settings}</span>
            </button>
            <button
              type="button"
              onClick={onOpenDevMenu}
              className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#8D6CE8]/70 text-[#D8B4FE] text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
            >
              <Terminal className="w-4 h-4" />
              <span>{s.devMenuTitle}</span>
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="w-full py-1.5 text-xs text-[#A7A2B5] hover:text-[#C7385B] cursor-pointer pt-1"
            >
              {s.returnTitle}
            </button>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL */}
      {screenState === 'GAME_OVER' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#09080D]/88 p-3">
          <div className="w-full max-w-[340px] bg-[#171321] border border-[#711E36] rounded p-5 text-center space-y-3.5">
            <h2 className="font-display-ar font-bold text-2xl text-[#C7385B]">
              {s.gameOverTitle}
            </h2>
            <p className="text-xs text-[#A7A2B5]">{s.gameOverSub}</p>
            <div className="pt-1 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleRestartCheckpoint}
                className="w-full py-2.5 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] font-bold text-sm cursor-pointer"
              >
                {s.retryCheckpoint}
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full py-2 rounded bg-[#09080D] border border-[#493477] text-[#A7A2B5] hover:text-[#EAE6F3] text-xs cursor-pointer"
              >
                {s.returnTitle}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE / CHAPTER CLEAR MODAL (Stages 1–13) */}
      {screenState === 'CHAPTER_CLEAR' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#09080D]/90 p-3">
          <div className="w-full max-w-[360px] bg-[#171321] border border-[#F0CF7B]/60 rounded p-5 text-center space-y-3 shadow-[0_0_50px_rgba(0,0,0,0.9)]">
            <div className="text-[11px] font-semibold text-[#D8B4FE]">
              {lang === 'ar' ? hud.levelTitleAr : hud.levelTitleEn}
            </div>
            <h2 className="font-display-ar font-bold text-xl text-[#F0CF7B]">
              {s.chapterClearTitle}
            </h2>
            <p className="text-xs text-[#EAE6F3] leading-relaxed">{s.chapterClearSub}</p>

            {hud.lastStageRank && (() => {
              const rankCol: Record<StageRankGrade, string> = {
                S: 'text-[#F0CF7B]',
                A: 'text-[#A3F0E7]',
                B: 'text-[#D8B4FE]',
                C: 'text-[#A7A2B5]',
              };
              const sec = hud.lastStageRank.bestTimeSec;
              return (
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#493477]/45 text-xs">
                  <div>
                    <div className="text-[10px] text-[#A7A2B5]">{s.stageRankLabel}</div>
                    <div className={`font-mono-num text-2xl font-black ${rankCol[hud.lastStageRank.rank]}`}>
                      {hud.lastStageRank.rank}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#A7A2B5]">{s.clearTimeLabel}</div>
                    <div className="font-mono-num text-sm font-bold text-[#EAE6F3]">
                      {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}
                    </div>
                    {hud.lastStageRank.noDamage && (
                      <div className="text-[10px] font-bold text-[#F0CF7B]">{s.noDamageBadge}</div>
                    )}
                  </div>
                  <div>
                    <div className="text-[10px] text-[#A7A2B5]">{s.maxComboLabel}</div>
                    <div className="font-mono-num text-sm font-bold text-[#FF6B8B]">
                      x{hud.lastStageRank.maxCombo}
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="flex items-center justify-center gap-5 py-1 text-xs text-[#A7A2B5] font-mono-num">
              <span>{s.coinsLabel}: {hud.coins}</span>
              <span>·</span>
              <span>{lang === 'ar' ? 'الآثار' : 'Relics'}: {hud.inventoryIds.length}</span>
            </div>
            <div className="pt-1 flex flex-col gap-2">
              {hud.levelIndex + 1 < LEVELS.length && (
                <button
                  type="button"
                  onClick={() => {
                    engineRef.current?.startLevel(hud.levelIndex + 1, false);
                    onScreenStateChange('PLAYING');
                  }}
                  className="w-full py-2.5 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] font-bold text-sm cursor-pointer shadow-[0_0_20px_rgba(113,30,54,0.5)]"
                >
                  {s.playNextStage}
                </button>
              )}
              <button
                type="button"
                onClick={() => setUpgradesOpen(true)}
                className="w-full py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#F0CF7B]/60 text-[#F0CF7B] font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>{s.upgradesTitle}</span>
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full py-2 rounded bg-[#09080D] border border-[#493477] text-[#EAE6F3] text-xs cursor-pointer"
              >
                {s.returnTitle}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FINAL VICTORY MODAL — ENDING: «الوريث الأخير» or BOSS RUSH */}
      {screenState === 'VICTORY' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#09080D]/95 p-3">
          <div className="w-full max-w-[360px] bg-[#171321] border-2 border-[#F0CF7B] rounded p-5 text-center space-y-3 shadow-[0_0_60px_rgba(240,207,123,0.22)]">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#493477]/40 border border-[#F0CF7B]/70 flex items-center justify-center text-[#F0CF7B]">
              <Crown className="w-6 h-6" />
            </div>
            <h2 className="font-display-ar font-bold text-xl text-[#F0CF7B]">
              {hud.bossRush?.active ? s.bossRushTitle : s.victoryTitle}
            </h2>
            <p className="text-xs text-[#EAE6F3] leading-relaxed">
              {hud.bossRush?.active
                ? `${s.clearTimeLabel}: ${Math.floor(Math.round(hud.bossRush.elapsedSec) / 60)}:${String(
                    Math.round(hud.bossRush.elapsedSec) % 60
                  ).padStart(2, '0')}`
                : s.victorySub}
            </p>
            {hud.lastStageRank && (
              <div className="flex items-center justify-center gap-4 text-xs font-mono-num text-[#F0CF7B]">
                <span>{s.stageRankLabel}: {hud.lastStageRank.rank}</span>
                <span>·</span>
                <span>{s.maxComboLabel}: x{hud.lastStageRank.maxCombo}</span>
              </div>
            )}
            <div className="flex items-center justify-center gap-3 py-1.5 text-[11px] text-[#A7A2B5] font-mono-num border-y border-[#493477]/40">
              <span>{s.coinsLabel}: {hud.coins}</span>
              <span>·</span>
              <span>{lang === 'ar' ? 'الآثار' : 'Relics'}: {hud.inventoryIds.length}</span>
              <span>·</span>
              <span>{lang === 'ar' ? 'الذكريات' : 'Lore'}: {hud.discoveredLoreIds.length}</span>
            </div>
            <div className="pt-1 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  if (hud.bossRush?.active) {
                    engineRef.current?.startBossRush(0);
                  } else {
                    engineRef.current?.startLevel(0, false);
                  }
                  onScreenStateChange('PLAYING');
                }}
                className="w-full py-2.5 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] font-bold text-sm cursor-pointer"
              >
                {s.replayChapter}
              </button>
              <button
                type="button"
                onClick={onReturnTitle}
                className="w-full py-2 rounded bg-[#09080D] border border-[#493477] text-[#EAE6F3] text-xs cursor-pointer"
              >
                {s.returnTitle}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
