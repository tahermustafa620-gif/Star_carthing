import React, { useRef } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Flame,
  Hand,
  HeartPulse,
  Moon,
  Move,
  RotateCcw,
  Shield,
  Sword,
  Wind,
  Zap,
} from 'lucide-react';
import { t } from '../game/i18n';
import { Language, TouchHudOffsets, TouchInputState } from '../game/types';

interface TouchControlsProps {
  touchRef: TouchInputState;
  scale: number;
  offsets?: TouchHudOffsets;
  editMode?: boolean;
  nearLadder: boolean;
  nearInteractable: boolean;
  dashReady: boolean;
  flameReady: boolean;
  burstReady: boolean;
  shadowFormReady: boolean;
  parryReady: boolean;
  parryActive: boolean;
  potions: number;
  lang: Language;
  onOffsetsChange?: (next: TouchHudOffsets) => void;
  onResetOffsets?: () => void;
  onExitEdit?: () => void;
}

const DEFAULT_OFFSETS: TouchHudOffsets = { dpadX: 0, dpadY: 0, actionsX: 0, actionsY: 0 };

export const TouchControls: React.FC<TouchControlsProps> = ({
  touchRef,
  scale,
  offsets = DEFAULT_OFFSETS,
  editMode = false,
  nearLadder,
  nearInteractable,
  dashReady,
  flameReady,
  burstReady,
  shadowFormReady,
  parryReady,
  parryActive,
  potions,
  lang,
  onOffsetsChange,
  onResetOffsets,
  onExitEdit,
}) => {
  const s = t(lang);
  const dragStateRef = useRef<{
    cluster: 'dpad' | 'actions';
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const bindHold = (key: 'left' | 'right' | 'up' | 'down' | 'jumpHeld') => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (editMode) return;
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      touchRef[key] = true;
      if (key === 'jumpHeld') {
        touchRef.jumpJustPressed = true;
      }
    },
    onPointerUp: (e: React.PointerEvent) => {
      if (editMode) return;
      e.preventDefault();
      touchRef[key] = false;
    },
    onPointerCancel: () => {
      touchRef[key] = false;
    },
  });

  const bindClusterDrag = (cluster: 'dpad' | 'actions') => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (!editMode) return;
      e.preventDefault();
      e.stopPropagation();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      dragStateRef.current = {
        cluster,
        startX: e.clientX,
        startY: e.clientY,
        originX: cluster === 'dpad' ? offsets.dpadX : offsets.actionsX,
        originY: cluster === 'dpad' ? offsets.dpadY : offsets.actionsY,
      };
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!editMode || !dragStateRef.current || dragStateRef.current.cluster !== cluster) return;
      e.preventDefault();
      const dx = Math.max(-220, Math.min(220, Math.round(dragStateRef.current.originX + (e.clientX - dragStateRef.current.startX))));
      const dy = Math.max(-180, Math.min(40, Math.round(dragStateRef.current.originY + (e.clientY - dragStateRef.current.startY))));
      if (cluster === 'dpad') {
        onOffsetsChange?.({ ...offsets, dpadX: dx, dpadY: dy });
      } else {
        onOffsetsChange?.({ ...offsets, actionsX: dx, actionsY: dy });
      }
    },
    onPointerUp: () => {
      dragStateRef.current = null;
    },
    onPointerCancel: () => {
      dragStateRef.current = null;
    },
  });

  const btnBase =
    'flex items-center justify-center rounded-full border border-[#EAE6F3]/28 bg-[#09080D]/44 backdrop-blur-[2px] active:bg-[#711E36]/80 active:scale-95 text-[#EAE6F3] shadow-[0_4px_16px_rgba(0,0,0,0.45)] select-none touch-none transition-transform cursor-pointer';
  const deckScale = Math.max(0.85, Math.min(1.12, scale));

  return (
    <div
      dir="ltr"
      className={`${
        editMode ? 'pointer-events-auto bg-[#09080D]/55' : 'pointer-events-none'
      } absolute inset-0 z-30 flex flex-col justify-end px-3 pb-3 sm:px-6 sm:pb-4 select-none`}
    >
      {/* Interactive Touch Layout Editor Banner */}
      {editMode && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="pointer-events-auto absolute top-3 inset-x-3 mx-auto max-w-[520px] bg-[#171321]/95 border border-[#F0CF7B]/80 rounded-xl px-3.5 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.8)] flex flex-col sm:flex-row items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2 text-xs text-[#EAE6F3]">
            <Move className="w-4 h-4 text-[#F0CF7B] shrink-0" />
            <span>{s.touchEditorHint}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onResetOffsets}
              className="px-2.5 py-1.5 rounded border border-[#493477] bg-[#09080D] hover:bg-[#241D35] text-[#A7A2B5] hover:text-[#EAE6F3] text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{s.resetTouchLayout}</span>
            </button>
            <button
              type="button"
              onClick={onExitEdit}
              className="px-3 py-1.5 rounded bg-[#711E36] hover:bg-[#8C2644] border border-[#FF6B8B]/60 text-[#EAE6F3] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{s.doneEditingLayout}</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex items-end justify-between w-full">
        {/* Left Thumb Zone: Translucent Floating Movement Pad */}
        <div
          {...bindClusterDrag('dpad')}
          className={`pointer-events-auto flex flex-col items-center gap-1.5 ${
            editMode ? 'p-2 rounded-2xl border-2 border-dashed border-[#F0CF7B]/80 bg-[#171321]/50 cursor-grab active:cursor-grabbing' : ''
          }`}
          style={{
            transform: `translate3d(${offsets.dpadX}px, ${offsets.dpadY}px, 0) scale(${deckScale})`,
            transformOrigin: 'bottom left',
          }}
        >
          {nearLadder && !editMode && (
            <button
              type="button"
              aria-label="Climb Up"
              {...bindHold('up')}
              className={`${btnBase} w-11 h-11 border-[#8D6CE8]/75`}
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2.5 p-1.5 rounded-full bg-[#09080D]/30 border border-[#EAE6F3]/12">
            <button
              type="button"
              aria-label="Move Left"
              {...bindHold('left')}
              className={`${btnBase} w-13 h-13 sm:w-14 sm:h-14`}
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              aria-label="Move Right"
              {...bindHold('right')}
              className={`${btnBase} w-13 h-13 sm:w-14 sm:h-14`}
            >
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
          {nearLadder && !editMode && (
            <button
              type="button"
              aria-label="Climb Down"
              {...bindHold('down')}
              className={`${btnBase} w-11 h-11 border-[#8D6CE8]/75`}
            >
              <ArrowDown className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Right Thumb Zone: Action & Skill Cluster (with Parry + Quick Potion) */}
        <div
          {...bindClusterDrag('actions')}
          className={`pointer-events-auto flex flex-col items-end gap-2 ${
            editMode ? 'p-2 rounded-2xl border-2 border-dashed border-[#F0CF7B]/80 bg-[#171321]/50 cursor-grab active:cursor-grabbing' : ''
          }`}
          style={{
            transform: `translate3d(${offsets.actionsX}px, ${offsets.actionsY}px, 0) scale(${deckScale})`,
            transformOrigin: 'bottom right',
          }}
        >
          {/* Upper Skill & Utility Row */}
          <div className="flex items-center gap-1.5">
            {nearInteractable && !editMode && (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  touchRef.interactJustPressed = true;
                }}
                className={`${btnBase} w-11 h-11 border-[#F0CF7B]/90 text-[#F0CF7B] bg-[#1F182C]/75`}
                title={lang === 'ar' ? 'تفاعل' : 'Interact'}
                aria-label={lang === 'ar' ? 'تفاعل' : 'Interact'}
              >
                <Hand className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onPointerDown={(e) => {
                if (editMode) return;
                e.preventDefault();
                touchRef.potionJustPressed = true;
              }}
              className={`${btnBase} relative w-11 h-11 ${
                potions > 0 ? 'border-[#A3F0E7]/85 text-[#A3F0E7]' : 'opacity-40'
              }`}
              aria-label={s.potionName}
            >
              <HeartPulse className="w-5 h-5" />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#09080D] border border-[#A3F0E7]/80 text-[9px] font-mono-num font-bold text-[#EAE6F3] flex items-center justify-center">
                {potions}
              </span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                if (editMode) return;
                e.preventDefault();
                touchRef.dashJustPressed = true;
              }}
              className={`${btnBase} w-11 h-11 ${
                dashReady ? 'border-[#5BA39E]/85 text-[#A3F0E7]' : 'opacity-40'
              }`}
              aria-label={s.skillDashName}
            >
              <Wind className="w-5 h-5" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                if (editMode) return;
                e.preventDefault();
                touchRef.specialJustPressed = true;
              }}
              className={`${btnBase} w-11 h-11 ${
                flameReady ? 'border-[#8D6CE8]/85 text-[#D8B4FE]' : 'opacity-40'
              }`}
              aria-label={s.skillFlameName}
            >
              <Flame className="w-5 h-5" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                if (editMode) return;
                e.preventDefault();
                touchRef.burstJustPressed = true;
              }}
              className={`${btnBase} w-11 h-11 ${
                burstReady ? 'border-[#C7385B]/90 text-[#FF6B8B]' : 'opacity-40'
              }`}
              aria-label={s.skillBurstName}
            >
              <Zap className="w-5 h-5" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                if (editMode) return;
                e.preventDefault();
                touchRef.shadowFormJustPressed = true;
              }}
              className={`${btnBase} w-11 h-11 ${
                shadowFormReady ? 'border-[#6E4BB8]/90 text-[#D8B4FE]' : 'opacity-40'
              }`}
              aria-label={s.skillShadowFormName}
            >
              <Moon className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Bottom Thumb Arc: Parry + Attack + Jump */}
          <div className="flex items-end gap-2.5">
            <button
              type="button"
              onPointerDown={(e) => {
                if (editMode) return;
                e.preventDefault();
                touchRef.parryJustPressed = true;
              }}
              className={`${btnBase} w-12 h-12 sm:w-13 sm:h-13 ${
                parryActive
                  ? 'border-2 border-[#F0CF7B] bg-[#4A3B18]/75 text-[#F7DC88]'
                  : parryReady
                  ? 'border-[#F0CF7B]/75 text-[#F0CF7B]'
                  : 'opacity-45'
              }`}
              aria-label={s.parryName}
            >
              <Shield className="w-5 h-5" />
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                if (editMode) return;
                e.preventDefault();
                touchRef.attackJustPressed = true;
              }}
              className={`${btnBase} w-15 h-15 sm:w-16 sm:h-16 border-2 border-[#FF6B8B]/80 bg-[#711E36]/65`}
              aria-label="Sword Attack"
            >
              <Sword className="w-6 h-6" />
            </button>

            <button
              type="button"
              {...bindHold('jumpHeld')}
              className={`${btnBase} w-16 h-16 sm:w-[68px] sm:h-[68px] border-2 border-[#8D6CE8]/85 bg-[#1D1630]/65 -translate-y-1`}
              aria-label="Jump"
            >
              <ArrowUp className="w-7 h-7" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

