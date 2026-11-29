import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, Coins, Crown, Feather, Flame, Heart, Lock, Map, Moon, Move, Play, ScrollText, Shield, Skull, Sparkles, Sword, Terminal, Trash2, Wind, X, Zap } from 'lucide-react';
import { ACHIEVEMENTS_CATALOG, BESTIARY_ENTRIES, ITEMS_CATALOG, LORE_ENTRIES, t } from '../game/i18n';
import { CHAPTER_GROUPS, LEVELS } from '../game/levels';
import { DevCheatsState, DevCommandAction, DialogueLine, DifficultyMode, EnemyKind, GameSettings, Language, SaveData, StageRankGrade } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface ModalShellProps {
  title: string;
  lang: Language;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, lang, onClose, children, wide }) => (
  <div
    dir={lang === 'ar' ? 'rtl' : 'ltr'}
    className="absolute inset-0 z-50 flex items-center justify-center bg-[#09080D]/85 p-3 sm:p-5"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full ${
        wide ? 'max-w-[540px]' : 'max-w-[400px]'
      } max-h-[92dvh] flex flex-col bg-[#171321] border border-[#493477] rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.9)]`}
    >
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-[#493477]/50">
        <h2 className="font-display-ar font-bold text-lg text-[#EAE6F3] truncate">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded border border-[#493477]/60 text-[#A7A2B5] hover:text-[#EAE6F3] hover:border-[#C7385B] transition-colors cursor-pointer shrink-0"
          aria-label={t(lang).close}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3.5 overflow-y-auto pr-scroll space-y-3 text-xs sm:text-sm text-[#EAE6F3]">
        {children}
      </div>
    </div>
  </div>
);

interface SettingsModalProps {
  settings: GameSettings;
  devUnlocked?: boolean;
  inGame?: boolean;
  onChange: (next: GameSettings) => void;
  onClearSave: () => void;
  onUnlockDevCode?: (code: string) => boolean;
  onOpenDevMenu?: () => void;
  onOpenTouchEditor?: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  devUnlocked = false,
  inGame = false,
  onChange,
  onClearSave,
  onUnlockDevCode,
  onOpenDevMenu,
  onOpenTouchEditor,
  onClose,
}) => {
  const s = t(settings.language);
  const [cleared, setCleared] = useState(false);
  const [devCodeInput, setDevCodeInput] = useState('');
  const [devError, setDevError] = useState(false);

  return (
    <ModalShell title={s.settingsTitle} lang={settings.language} onClose={onClose}>
      {/* Language */}
      <div className="flex items-center justify-between gap-4 py-1">
        <span className="text-[#A7A2B5]">{s.language}</span>
        <div className="flex items-center gap-1 p-1 bg-[#09080D] rounded border border-[#493477]/50">
          {(['ar', 'en'] as Language[]).map((lng) => (
            <button
              key={lng}
              type="button"
              onClick={() => onChange({ ...settings, language: lng })}
              className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors ${
                settings.language === lng
                  ? 'bg-[#711E36] text-[#EAE6F3]'
                  : 'text-[#A7A2B5] hover:text-[#EAE6F3]'
              }`}
            >
              {lng === 'ar' ? 'العربية' : 'English'}
            </button>
          ))}
        </div>
      </div>

      {/* Music Volume */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-[#A7A2B5]">{s.musicVol}</span>
          <span className="font-mono-num">{Math.round(settings.musicVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.musicVolume}
          onChange={(e) => onChange({ ...settings, musicVolume: parseFloat(e.target.value) })}
          className="w-full accent-[#711E36] cursor-pointer"
        />
      </div>

      {/* SFX Volume */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-[#A7A2B5]">{s.sfxVol}</span>
          <span className="font-mono-num">{Math.round(settings.sfxVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={settings.sfxVolume}
          onChange={(e) => onChange({ ...settings, sfxVolume: parseFloat(e.target.value) })}
          className="w-full accent-[#711E36] cursor-pointer"
        />
      </div>

      {/* Mute */}
      <label className="flex items-center justify-between py-1 cursor-pointer">
        <span className="text-[#A7A2B5]">{s.muteAll}</span>
        <input
          type="checkbox"
          checked={settings.muted}
          onChange={(e) => onChange({ ...settings, muted: e.target.checked })}
          className="w-4 h-4 accent-[#711E36]"
        />
      </label>

      {/* Screen Shake */}
      <label className="flex items-center justify-between py-1 cursor-pointer">
        <span className="text-[#A7A2B5]">{s.screenShake}</span>
        <input
          type="checkbox"
          checked={settings.screenShake !== false}
          onChange={(e) => onChange({ ...settings, screenShake: e.target.checked })}
          className="w-4 h-4 accent-[#711E36]"
        />
      </label>

      {/* Graphics */}
      <div className="flex items-center justify-between gap-3 py-1">
        <span className="text-[#A7A2B5]">{s.graphics}</span>
        <div className="flex items-center gap-1 p-1 bg-[#09080D] rounded border border-[#493477]/50">
          {(['high', 'medium', 'low'] as const).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onChange({ ...settings, graphics: q })}
              className={`px-2.5 py-1 rounded text-xs cursor-pointer transition-colors ${
                settings.graphics === q
                  ? 'bg-[#493477] text-[#EAE6F3]'
                  : 'text-[#A7A2B5] hover:text-[#EAE6F3]'
              }`}
            >
              {q === 'high' ? s.gfxHigh : q === 'medium' ? s.gfxMed : s.gfxLow}
            </button>
          ))}
        </div>
      </div>

      {/* Touch Controls Mode */}
      <div className="flex items-center justify-between gap-3 py-1">
        <span className="text-[#A7A2B5]">{s.touchControls}</span>
        <div className="flex items-center gap-1 p-1 bg-[#09080D] rounded border border-[#493477]/50">
          {(['auto', 'on', 'off'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChange({ ...settings, touchControls: m })}
              className={`px-2.5 py-1 rounded text-xs cursor-pointer transition-colors ${
                settings.touchControls === m
                  ? 'bg-[#493477] text-[#EAE6F3]'
                  : 'text-[#A7A2B5] hover:text-[#EAE6F3]'
              }`}
            >
              {m === 'auto' ? s.touchAuto : m === 'on' ? s.touchOn : s.touchOff}
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty Mode */}
      <div className="flex items-center justify-between gap-3 py-1">
        <span className="text-[#A7A2B5]">{s.difficultyLabel}</span>
        <div className="flex items-center gap-1 p-1 bg-[#09080D] rounded border border-[#493477]/50">
          {(['normal', 'hard', 'nightmare'] as DifficultyMode[]).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => onChange({ ...settings, difficulty: diff })}
              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors ${
                (settings.difficulty ?? 'normal') === diff
                  ? diff === 'nightmare'
                    ? 'bg-[#711E36] text-[#F0CF7B]'
                    : 'bg-[#493477] text-[#EAE6F3]'
                  : 'text-[#A7A2B5] hover:text-[#EAE6F3]'
              }`}
            >
              {diff === 'normal' ? s.diffNormal : diff === 'hard' ? s.diffHard : s.diffNightmare}
            </button>
          ))}
        </div>
      </div>

      {/* Touch Scale */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-[#A7A2B5]">{s.touchScale}</span>
          <span className="font-mono-num">{Math.round(settings.touchScale * 100)}%</span>
        </div>
        <input
          type="range"
          min={0.8}
          max={1.25}
          step={0.05}
          value={settings.touchScale}
          onChange={(e) => onChange({ ...settings, touchScale: parseFloat(e.target.value) })}
          className="w-full accent-[#493477] cursor-pointer"
        />
      </div>

      {inGame && onOpenTouchEditor && (
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenTouchEditor();
          }}
          className="w-full py-2 px-3 rounded border border-[#F0CF7B]/60 bg-[#09080D] hover:bg-[#241D35] text-[#F0CF7B] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <Move className="w-3.5 h-3.5" />
          <span>{s.editTouchLayout}</span>
        </button>
      )}

      {/* Sensitivity */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-[#A7A2B5]">{s.sensitivity}</span>
          <span className="font-mono-num">{settings.sensitivity.toFixed(2)}x</span>
        </div>
        <input
          type="range"
          min={0.75}
          max={1.35}
          step={0.05}
          value={settings.sensitivity}
          onChange={(e) => onChange({ ...settings, sensitivity: parseFloat(e.target.value) })}
          className="w-full accent-[#493477] cursor-pointer"
        />
      </div>

      {/* Mobile Home Screen Install & Developer Code (622011) */}
      <div className="pt-2 border-t border-[#493477]/40 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-xs text-[#A7A2B5]">
            {settings.language === 'ar' ? 'تثبيت اللعبة على الهاتف' : 'Mobile Home Screen'}
          </span>
          <PWAInstallButton lang={settings.language} />
        </div>

        {onUnlockDevCode && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#A7A2B5] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#D8B4FE]" />
                <span>{s.devCodeLabel}</span>
              </span>
              {devUnlocked && onOpenDevMenu && (
                <button
                  type="button"
                  onClick={onOpenDevMenu}
                  className="px-2.5 py-1 rounded bg-[#493477]/70 hover:bg-[#6E4BB8] text-[#EAE6F3] text-xs font-bold cursor-pointer"
                >
                  {s.devMenuTitle}
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const ok = onUnlockDevCode(devCodeInput.trim());
                if (ok) {
                  setDevError(false);
                  setDevCodeInput('');
                } else {
                  setDevError(true);
                }
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                inputMode="numeric"
                value={devCodeInput}
                onChange={(e) => {
                  setDevCodeInput(e.target.value);
                  setDevError(false);
                }}
                placeholder={s.devCodePlaceholder}
                className="flex-1 bg-[#09080D] border border-[#493477]/70 focus:border-[#8D6CE8] rounded px-3 py-1.5 text-xs text-[#EAE6F3] font-mono-num outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded bg-[#493477] hover:bg-[#6E4BB8] text-[#EAE6F3] text-xs font-bold cursor-pointer"
              >
                {s.devCodeOpen}
              </button>
            </form>
            {devError && (
              <p className="text-[11px] text-[#C7385B]">
                {settings.language === 'ar' ? 'الكود غير صحيح' : 'Invalid developer code'}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[#493477]/40 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            onClearSave();
            setCleared(true);
          }}
          className="px-3 py-2 rounded border border-[#711E36] text-[#C7385B] hover:bg-[#711E36]/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{cleared ? s.clearSaveDone : s.clearSave}</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] text-xs font-bold cursor-pointer"
        >
          {s.close}
        </button>
      </div>
    </ModalShell>
  );
};

interface DevMenuModalProps {
  lang: Language;
  devUnlocked: boolean;
  cheats: DevCheatsState;
  inGame: boolean;
  onUnlockDevCode: (code: string) => boolean;
  onCheatsChange: (next: DevCheatsState) => void;
  onRunAction: (action: DevCommandAction) => void;
  onClose: () => void;
}

export const DevMenuModal: React.FC<DevMenuModalProps> = ({
  lang,
  devUnlocked,
  cheats,
  inGame,
  onUnlockDevCode,
  onCheatsChange,
  onRunAction,
  onClose,
}) => {
  const s = t(lang);
  const ar = lang === 'ar';
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState(false);

  const toggleBtn = (
    active: boolean,
    labelAr: string,
    labelEn: string,
    icon: React.ReactNode,
    onClick: () => void
  ) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-between px-3 py-2.5 rounded border text-xs font-bold cursor-pointer transition-colors ${
        active
          ? 'bg-[#711E36]/80 border-[#FF6B8B] text-[#EAE6F3]'
          : 'bg-[#09080D]/85 border-[#493477]/60 text-[#A7A2B5] hover:text-[#EAE6F3]'
      }`}
    >
      <span className="flex items-center gap-2">
        {icon}
        <span>{ar ? labelAr : labelEn}</span>
      </span>
      <span className={`font-mono-num text-[11px] ${active ? 'text-[#F0CF7B]' : 'text-[#A7A2B5]'}`}>
        {active ? 'ON' : 'OFF'}
      </span>
    </button>
  );

  const actionBtn = (labelAr: string, labelEn: string, icon: React.ReactNode, action: DevCommandAction) => (
    <button
      type="button"
      onClick={() => onRunAction(action)}
      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-[#09080D] hover:bg-[#241D35] border border-[#493477]/70 text-[#EAE6F3] text-xs font-semibold cursor-pointer transition-colors"
    >
      {icon}
      <span>{ar ? labelAr : labelEn}</span>
    </button>
  );

  if (!devUnlocked) {
    return (
      <ModalShell title={s.devMenuTitle} lang={lang} onClose={onClose}>
        <div className="space-y-4">
          <div className="p-3.5 rounded bg-[#09080D]/85 border border-[#8D6CE8]/50 flex items-center gap-3">
            <Terminal className="w-5 h-5 text-[#D8B4FE] shrink-0" />
            <p className="text-xs text-[#EAE6F3] leading-relaxed">
              {ar
                ? 'أدخل كود المطور (622011) لفتح خيارات المطور، أوامر الغش، والانتقال المباشر لجميع المراحل والزعماء.'
                : 'Enter Developer Code (622011) to unlock Developer Options, cheats, and direct warps across all 14 stages.'}
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const ok = onUnlockDevCode(codeInput.trim());
              if (ok) {
                setCodeError(false);
                setCodeInput('');
              } else {
                setCodeError(true);
              }
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              inputMode="numeric"
              autoFocus
              value={codeInput}
              onChange={(e) => {
                setCodeInput(e.target.value);
                setCodeError(false);
              }}
              placeholder={s.devCodePlaceholder}
              className="flex-1 bg-[#09080D] border border-[#493477]/75 focus:border-[#8D6CE8] rounded px-3.5 py-2 text-sm text-[#EAE6F3] font-mono-num outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] text-xs font-bold cursor-pointer"
            >
              {s.devCodeOpen}
            </button>
          </form>
          {codeError && (
            <p className="text-xs text-[#C7385B]">
              {ar ? 'الكود غير صحيح — جرّب 622011' : 'Invalid code — try 622011'}
            </p>
          )}
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell title={`${s.devMenuTitle} · 622011`} lang={lang} onClose={onClose} wide>
      <div className="p-3 rounded bg-[#09080D]/85 border border-[#8D6CE8]/50 flex items-center justify-between text-xs">
        <span className="text-[#D8B4FE] font-semibold flex items-center gap-2">
          <Terminal className="w-4 h-4" />
          <span>
            {ar
              ? 'وضع المطور مفعل — يمكنك التحكم بالخصائص والمراحل فورًا.'
              : 'Developer Mode Active — Toggle cheats or warp directly.'}
          </span>
        </span>
        {!inGame && (
          <span className="text-[#F0CF7B] font-semibold">
            {ar ? 'ابدأ اللعب لتطبيق أوامر المرحلة' : 'Enter a stage to run stage actions'}
          </span>
        )}
      </div>

      {/* Cheat Toggles */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-[#F0CF7B]">
          {ar ? 'تعديلات القتال والحركة' : 'Combat & Movement Toggles'}
        </h3>
        <div className="grid grid-cols-1 gap-2">
          {toggleBtn(
            cheats.godMode,
            'حصانة كاملة (بدون ضرر)',
            'God Mode (Invincible)',
            <Shield className="w-4 h-4 text-[#A3F0E7]" />,
            () => onCheatsChange({ ...cheats, godMode: !cheats.godMode })
          )}
          {toggleBtn(
            cheats.oneHitKill,
            'ضربة واحدة قاتلة',
            'One-Hit Kill',
            <Skull className="w-4 h-4 text-[#FF6B8B]" />,
            () => onCheatsChange({ ...cheats, oneHitKill: !cheats.oneHitKill })
          )}
          {toggleBtn(
            cheats.infiniteSkills,
            'مهارات بلا انتظار (0 تبريد)',
            'Infinite Skills (0 Cooldown)',
            <Zap className="w-4 h-4 text-[#D8B4FE]" />,
            () => onCheatsChange({ ...cheats, infiniteSkills: !cheats.infiniteSkills })
          )}
          <div className="flex items-center justify-between px-3 py-2 rounded border border-[#493477]/60 bg-[#09080D]/85 text-xs">
            <span className="flex items-center gap-2 text-[#A7A2B5] font-bold">
              <Wind className="w-4 h-4 text-[#A3F0E7]" />
              <span>{ar ? 'مضاعف السرعة' : 'Speed Multiplier'}</span>
            </span>
            <div className="flex items-center gap-1">
              {[1, 1.4, 1.8].map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => onCheatsChange({ ...cheats, speedMultiplier: mult })}
                  className={`px-2 py-0.5 rounded font-mono-num text-[11px] cursor-pointer ${
                    cheats.speedMultiplier === mult
                      ? 'bg-[#711E36] text-[#EAE6F3]'
                      : 'bg-[#171321] text-[#A7A2B5]'
                  }`}
                >
                  {mult}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Player Quick Actions */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-[#D8B4FE]">
          {ar ? 'أوامر الشخصية والقدرات' : 'Player & Ability Actions'}
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {actionBtn('+100 عملة', '+100 Coins', <Coins className="w-3.5 h-3.5 text-[#F0CF7B]" />, {
            type: 'add_coins',
            amount: 100,
          })}
          {actionBtn('شحن الحياة بالكامل', 'Full Heal', <Heart className="w-3.5 h-3.5 text-[#C7385B]" />, {
            type: 'heal_full',
          })}
          {actionBtn('أقصى ترقيات', 'Max Upgrades', <Sparkles className="w-3.5 h-3.5 text-[#F0CF7B]" />, {
            type: 'max_upgrades',
          })}
          {actionBtn('فتح القفز المزدوج', 'Unlock Double Jump', <Feather className="w-3.5 h-3.5 text-[#A3F0E7]" />, {
            type: 'unlock_double_jump',
          })}
          {actionBtn('تفعيل التحول الظلي', 'Trigger Shadow Form', <Moon className="w-3.5 h-3.5 text-[#D8B4FE]" />, {
            type: 'trigger_shadow_form',
          })}
          {actionBtn('هزيمة الزعيم الحالي', 'Defeat Active Boss', <Crown className="w-3.5 h-3.5 text-[#FF6B8B]" />, {
            type: 'kill_boss',
          })}
        </div>
      </div>

      {/* Stage & Boss Warps (All 5 Chapters / 14 Stages) */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-[#A3F0E7]">
          {ar ? 'الانتقال السريع لجميع المراحل والزعماء (١–١٤)' : 'All 14 Stages & Bosses Teleport'}
        </h3>
        <div className="max-h-48 overflow-y-auto pr-scroll space-y-2 pr-1">
          {CHAPTER_GROUPS.map((ch) => (
            <div key={ch.chapterNumber} className="p-2 rounded bg-[#09080D]/60 border border-[#493477]/40 space-y-1.5">
              <div className="text-[11px] font-bold text-[#F0CF7B]">
                {ar ? ch.titleAr : ch.titleEn}
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {ch.stageIndices.map((idx) => {
                  const lvl = LEVELS[idx];
                  if (!lvl) return null;
                  return (
                    <div key={idx} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onRunAction({ type: 'warp_level', levelIndex: idx, toBoss: false })}
                        className="flex-1 flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#171321] hover:bg-[#241D35] border border-[#493477]/60 text-[#EAE6F3] text-[11px] font-semibold cursor-pointer truncate"
                      >
                        <Flame className="w-3 h-3 text-[#A3F0E7] shrink-0" />
                        <span className="truncate">{idx + 1}. {ar ? lvl.titleAr.split('·')[1]?.trim() || lvl.titleAr : lvl.titleEn.split('·')[1]?.trim() || lvl.titleEn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRunAction({ type: 'warp_level', levelIndex: idx, toBoss: true })}
                        title={ar ? lvl.bossArena?.nameAr : lvl.bossArena?.nameEn}
                        className="px-2.5 py-1.5 rounded bg-[#711E36]/75 hover:bg-[#8C2644] border border-[#C7385B]/60 text-[#EAE6F3] text-[11px] font-bold cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        <Skull className="w-3 h-3 text-[#FF6B8B]" />
                        <span>{ar ? 'زعيم' : 'Boss'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-[#493477]/40 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] text-xs font-bold cursor-pointer"
        >
          {s.close}
        </button>
      </div>
    </ModalShell>
  );
};

interface ArchiveModalProps {
  lang: Language;
  inventoryIds: string[];
  loreIds: string[];
  encounteredEnemies?: EnemyKind[];
  bestiaryKills?: Partial<Record<EnemyKind, number>>;
  unlockedAchievements?: string[];
  dialogueHistory: DialogueLine[];
  initialTab?: 'inventory' | 'bestiary' | 'achievements' | 'history';
  onClose: () => void;
}

export const ArchiveModal: React.FC<ArchiveModalProps> = ({
  lang,
  inventoryIds,
  loreIds,
  encounteredEnemies = [],
  bestiaryKills = {},
  unlockedAchievements = [],
  dialogueHistory,
  initialTab = 'inventory',
  onClose,
}) => {
  const s = t(lang);
  const ar = lang === 'ar';
  const [tab, setTab] = useState<'inventory' | 'bestiary' | 'achievements' | 'history'>(initialTab);
  const [bestiaryFilter, setBestiaryFilter] = useState<'all' | 'minion' | 'boss'>('all');

  const encounteredSet = new Set(encounteredEnemies);
  const discoveredCount = BESTIARY_ENTRIES.filter((entry) => encounteredSet.has(entry.kind)).length;
  const totalBosses = BESTIARY_ENTRIES.filter((entry) => entry.category === 'boss').length;
  const discoveredBosses = BESTIARY_ENTRIES.filter(
    (entry) => entry.category === 'boss' && encounteredSet.has(entry.kind)
  ).length;
  const filteredBestiary = BESTIARY_ENTRIES.filter(
    (entry) => bestiaryFilter === 'all' || entry.category === bestiaryFilter
  );
  const unlockedAchSet = new Set(unlockedAchievements);

  const modalTitle =
    tab === 'inventory'
      ? s.inventoryAndLore
      : tab === 'bestiary'
      ? s.bestiary
      : tab === 'achievements'
      ? s.achievementsTab
      : s.dialogueHistory;

  return (
    <ModalShell title={modalTitle} lang={lang} onClose={onClose} wide>
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#493477]/40 pb-3">
        <button
          type="button"
          onClick={() => setTab('inventory')}
          className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            tab === 'inventory' ? 'bg-[#711E36] text-[#EAE6F3]' : 'bg-[#09080D] text-[#A7A2B5] hover:text-[#EAE6F3]'
          }`}
        >
          {s.inventoryAndLore}
        </button>
        <button
          type="button"
          onClick={() => setTab('bestiary')}
          className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            tab === 'bestiary' ? 'bg-[#711E36] text-[#EAE6F3]' : 'bg-[#09080D] text-[#A7A2B5] hover:text-[#EAE6F3]'
          }`}
        >
          <Skull className="w-3.5 h-3.5" />
          <span>{s.bestiary}</span>
          <span className="font-mono-num text-[10px] opacity-85">
            ({discoveredCount}/{BESTIARY_ENTRIES.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('achievements')}
          className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            tab === 'achievements' ? 'bg-[#711E36] text-[#EAE6F3]' : 'bg-[#09080D] text-[#A7A2B5] hover:text-[#EAE6F3]'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>{s.achievementsTab}</span>
          <span className="font-mono-num text-[10px] opacity-85">
            ({unlockedAchSet.size}/{ACHIEVEMENTS_CATALOG.length})
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            tab === 'history' ? 'bg-[#711E36] text-[#EAE6F3]' : 'bg-[#09080D] text-[#A7A2B5] hover:text-[#EAE6F3]'
          }`}
        >
          {s.dialogueHistory} ({dialogueHistory.length})
        </button>
      </div>

      {tab === 'inventory' ? (
        <div className="space-y-5">
          <div>
            <h3 className="text-xs font-bold text-[#F0CF7B] mb-2">
              {ar ? 'الآثار والمقتنيات' : 'Relics & Items'}
            </h3>
            {inventoryIds.length === 0 ? (
              <p className="text-[#A7A2B5] text-xs">{s.emptyInventory}</p>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {inventoryIds.map((id) => {
                  const item = ITEMS_CATALOG[id];
                  if (!item) return null;
                  return (
                    <div
                      key={id}
                      className="p-3 rounded bg-[#09080D]/80 border border-[#493477]/60 flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded bg-[#493477]/30 flex items-center justify-center shrink-0 text-[#F0CF7B]">
                        {item.icon === 'feather' ? (
                          <Feather className="w-4 h-4" />
                        ) : item.icon === 'scroll' ? (
                          <ScrollText className="w-4 h-4" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-[#EAE6F3]">
                          {ar ? item.nameAr : item.nameEn}
                        </div>
                        <div className="text-xs text-[#A7A2B5] mt-0.5 leading-relaxed">
                          {ar ? item.descAr : item.descEn}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold text-[#8D6CE8] mb-2">
              {ar ? 'ألواح أسترافال المكتشفة' : 'Discovered Astraval Lore'}
            </h3>
            {loreIds.length === 0 ? (
              <p className="text-[#A7A2B5] text-xs">
                {ar ? 'لم تكتشف ألواحًا أثرية بعد.' : 'No lore tablets discovered yet.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {loreIds.map((lid) => {
                  const lore = LORE_ENTRIES[lid];
                  if (!lore) return null;
                  return (
                    <div
                      key={lid}
                      className="p-3 rounded bg-[#09080D]/80 border border-[#493477]/50"
                    >
                      <div className="font-bold text-[#EAE6F3] mb-1">
                        {ar ? lore.titleAr : lore.titleEn}
                      </div>
                      <p className="text-xs text-[#A7A2B5] leading-relaxed">
                        {ar ? lore.bodyAr : lore.bodyEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : tab === 'bestiary' ? (
        <div className="space-y-3">
          {/* Bestiary Discovery Summary & Filter Controls */}
          <div className="flex flex-col gap-2 bg-[#09080D]/85 border border-[#493477]/55 rounded p-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#A7A2B5]">
              <span>
                {s.bestiaryDiscovered}:{' '}
                <strong className="font-mono-num text-[#F0CF7B]">
                  {discoveredCount}/{BESTIARY_ENTRIES.length}
                </strong>
              </span>
              <span>
                {s.bestiaryBosses}:{' '}
                <strong className="font-mono-num text-[#FF6B8B]">
                  {discoveredBosses}/{totalBosses}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['all', 'minion', 'boss'] as const).map((filterKey) => (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setBestiaryFilter(filterKey)}
                  className={`flex-1 py-1.5 px-2 rounded text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                    bestiaryFilter === filterKey
                      ? 'bg-[#493477] text-[#EAE6F3]'
                      : 'bg-[#171321] text-[#A7A2B5] hover:text-[#EAE6F3]'
                  }`}
                >
                  {filterKey === 'all'
                    ? s.bestiaryAll
                    : filterKey === 'minion'
                    ? s.bestiaryMinions
                    : s.bestiaryBosses}
                </button>
              ))}
            </div>
          </div>

          {/* Bestiary Entries */}
          <div className="space-y-2.5">
            {filteredBestiary.map((entry) => {
              const unlocked = encounteredSet.has(entry.kind);
              const kills = bestiaryKills[entry.kind] ?? 0;
              const isBoss = entry.category === 'boss';

              if (!unlocked) {
                return (
                  <div
                    key={entry.kind}
                    className="p-3 rounded bg-[#09080D]/60 border border-[#493477]/35 flex items-start gap-3 opacity-80"
                  >
                    <div className="w-9 h-9 rounded bg-[#171321] border border-[#493477]/45 flex items-center justify-center shrink-0 text-[#A7A2B5]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-[#A7A2B5]">
                          {s.bestiaryLockedTitle}
                        </span>
                        <span
                          className={`text-[10px] font-semibold shrink-0 ${
                            isBoss ? 'text-[#C7385B]' : 'text-[#8D6CE8]'
                          }`}
                        >
                          {isBoss ? s.bestiaryBosses : s.bestiaryMinions}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#A7A2B5]/80 mt-1 leading-relaxed">
                        {s.bestiaryLockedHint}
                      </p>
                    </div>
                  </div>
                );
              }

              const threatStars = '★'.repeat(entry.threatRating) + '☆'.repeat(5 - entry.threatRating);

              return (
                <div
                  key={entry.kind}
                  className={`p-3 rounded bg-[#09080D]/90 border space-y-2 ${
                    isBoss ? 'border-[#C7385B]/65' : 'border-[#493477]/65'
                  }`}
                >
                  {/* Header: Portrait Icon + Name + Title + Category */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded flex items-center justify-center shrink-0 border ${
                          isBoss
                            ? 'bg-[#711E36]/30 border-[#C7385B]/70 text-[#F0CF7B]'
                            : 'bg-[#493477]/25 border-[#8D6CE8]/55 text-[#D8B4FE]'
                        }`}
                      >
                        {isBoss ? <Crown className="w-4 h-4" /> : <Skull className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="font-display-ar font-bold text-sm text-[#EAE6F3] leading-snug">
                          {ar ? entry.nameAr : entry.nameEn}
                        </div>
                        <div className="text-[11px] text-[#F0CF7B]/90">
                          {ar ? entry.titleAr : entry.titleEn}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold shrink-0 ${
                        isBoss ? 'text-[#FF6B8B]' : 'text-[#A7A2B5]'
                      }`}
                    >
                      {isBoss ? (ar ? 'زعيم' : 'BOSS') : ar ? 'عدو' : 'FOE'}
                    </span>
                  </div>

                  {/* Clean Unboxed Stats Strip (Zero Pills, Monospace Numerals) */}
                  <div className="grid grid-cols-4 gap-1.5 pt-1.5 border-t border-[#493477]/35 text-[11px]">
                    <div>
                      <div className="text-[10px] text-[#A7A2B5] flex items-center gap-1">
                        <Heart className="w-2.5 h-2.5 text-[#C7385B]" />
                        <span>{s.bestiaryHp}</span>
                      </div>
                      <div className="font-mono-num font-bold text-[#EAE6F3]">{entry.hp}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#A7A2B5] flex items-center gap-1">
                        <Sword className="w-2.5 h-2.5 text-[#F0CF7B]" />
                        <span>{s.bestiaryDmg}</span>
                      </div>
                      <div className="font-mono-num font-bold text-[#EAE6F3]">{entry.damage}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#A7A2B5] flex items-center gap-1">
                        <Shield className="w-2.5 h-2.5 text-[#8D6CE8]" />
                        <span>{s.bestiaryKills}</span>
                      </div>
                      <div className="font-mono-num font-bold text-[#D8B4FE]">{kills}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#A7A2B5]">{s.bestiaryThreat}</div>
                      <div className="font-mono-num text-[#F0CF7B] tracking-tighter text-[11px]">
                        {threatStars}
                      </div>
                    </div>
                  </div>

                  {/* Abilities & Habitat */}
                  <div className="space-y-1 text-[11px] leading-relaxed pt-1 border-t border-[#493477]/25">
                    <div>
                      <span className="text-[#D8B4FE] font-semibold">{s.bestiaryAbilities}: </span>
                      <span className="text-[#EAE6F3]/90">
                        {ar ? entry.abilitiesAr : entry.abilitiesEn}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#F0CF7B] font-semibold">{s.bestiaryHabitat}: </span>
                      <span className="text-[#A7A2B5]">
                        {ar ? entry.habitatAr : entry.habitatEn}
                      </span>
                    </div>
                  </div>

                  {/* Lore */}
                  <p className="text-[11px] text-[#A7A2B5] leading-relaxed bg-[#171321]/70 rounded p-2 border border-[#493477]/30">
                    {ar ? entry.loreAr : entry.loreEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : tab === 'achievements' ? (
        <div className="space-y-2.5">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const done = unlockedAchSet.has(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-3 rounded border flex items-start justify-between gap-3 ${
                  done
                    ? 'bg-[#09080D]/90 border-[#F0CF7B]/70'
                    : 'bg-[#09080D]/55 border-[#493477]/40 opacity-75'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded flex items-center justify-center shrink-0 border ${
                      done
                        ? 'bg-[#4A3B18]/40 border-[#F0CF7B] text-[#F0CF7B]'
                        : 'bg-[#171321] border-[#493477]/50 text-[#A7A2B5]'
                    }`}
                  >
                    {done ? <Award className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs sm:text-sm text-[#EAE6F3]">
                      {ar ? ach.titleAr : ach.titleEn}
                    </div>
                    <p className="text-[11px] text-[#A7A2B5] mt-0.5 leading-relaxed">
                      {ar ? ach.descAr : ach.descEn}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-end">
                  <div className="flex items-center gap-1 text-xs font-mono-num font-bold text-[#F0CF7B]">
                    <Coins className="w-3.5 h-3.5" />
                    <span>+{ach.rewardCoins}</span>
                  </div>
                  <div className={`text-[10px] mt-0.5 font-semibold ${done ? 'text-[#A3F0E7]' : 'text-[#A7A2B5]'}`}>
                    {done ? (ar ? 'مكتمل' : 'Unlocked') : ar ? 'مغلق' : 'Locked'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          {dialogueHistory.length === 0 ? (
            <p className="text-[#A7A2B5] text-xs">{s.emptyHistory}</p>
          ) : (
            dialogueHistory.map((d, i) => (
              <div
                key={`${d.id}_${i}`}
                className="p-3 rounded bg-[#09080D]/80 border border-[#493477]/40"
              >
                <div className="text-xs font-bold text-[#F0CF7B] mb-1">
                  {ar ? d.speakerAr : d.speakerEn}
                </div>
                <p className="text-xs sm:text-sm text-[#EAE6F3] leading-relaxed">
                  {ar ? d.textAr : d.textEn}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </ModalShell>
  );
};

export const ChaptersModal: React.FC<{
  lang: Language;
  saveData: SaveData;
  devUnlocked: boolean;
  onSelectStage: (levelIndex: number) => void;
  onClose: () => void;
}> = ({ lang, saveData, devUnlocked, onSelectStage, onClose }) => {
  const s = t(lang);
  const ar = lang === 'ar';

  return (
    <ModalShell title={s.chaptersButton} lang={lang} onClose={onClose} wide>
      <div className="space-y-4">
        {!devUnlocked && (
          <div className="px-3 py-2 rounded bg-[#09080D]/85 border border-[#493477]/60 text-xs text-[#A7A2B5] flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-[#F0CF7B] shrink-0" />
            <span>{s.stageLockedNote}</span>
          </div>
        )}
        {CHAPTER_GROUPS.map((ch) => (
          <div
            key={ch.chapterNumber}
            className="p-3.5 rounded bg-[#09080D]/80 border border-[#493477]/60 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#493477]/35 pb-2">
              <div>
                <h3 className="font-display-ar font-bold text-base text-[#F0CF7B]">
                  {ar ? ch.titleAr : ch.titleEn}
                </h3>
                <p className="text-xs text-[#A7A2B5]">{ar ? ch.subtitleAr : ch.subtitleEn}</p>
              </div>
              <Map className="w-4 h-4 text-[#8D6CE8] shrink-0" />
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {ch.stageIndices.map((idx) => {
                const lvl = LEVELS[idx];
                if (!lvl) return null;
                const unlocked = devUnlocked || idx <= (saveData.unlockedLevel ?? 0);
                const completed = saveData.completedLevels.includes(idx);
                const rankRec = saveData.stageRanks?.[idx];
                const rankColor: Record<StageRankGrade, string> = {
                  S: 'text-[#F0CF7B]',
                  A: 'text-[#A3F0E7]',
                  B: 'text-[#D8B4FE]',
                  C: 'text-[#A7A2B5]',
                };
                const fmtTime = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectStage(idx)}
                    className={`p-2.5 rounded border text-start transition-colors flex flex-col justify-between gap-2 ${
                      unlocked
                        ? 'bg-[#171321] hover:bg-[#241D35] border-[#493477]/80 hover:border-[#C7385B] cursor-pointer'
                        : 'bg-[#09080D]/60 border-[#493477]/30 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="text-xs font-bold text-[#EAE6F3]">
                        {idx + 1}. {ar ? lvl.titleAr.split('·')[1]?.trim() || lvl.titleAr : lvl.titleEn.split('·')[1]?.trim() || lvl.titleEn}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {rankRec && (
                          <span className={`font-mono-num text-xs font-black ${rankColor[rankRec.rank]}`}>
                            {rankRec.rank} · {fmtTime(rankRec.bestTimeSec)}
                          </span>
                        )}
                        {completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#A3F0E7] shrink-0" />
                        ) : unlocked ? (
                          <Play className="w-3.5 h-3.5 text-[#F0CF7B] shrink-0" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-[#A7A2B5] shrink-0" />
                        )}
                      </div>
                    </div>
                    {lvl.bossArena && (
                      <div className="text-[11px] text-[#C7385B] flex items-center justify-between gap-2 truncate">
                        <span className="flex items-center gap-1 truncate">
                          <Skull className="w-3 h-3 shrink-0" />
                          <span className="truncate">{ar ? lvl.bossArena.nameAr : lvl.bossArena.nameEn}</span>
                        </span>
                        {rankRec?.noDamage && (
                          <span className="text-[10px] font-bold text-[#F0CF7B] shrink-0">
                            {s.noDamageBadge}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </ModalShell>
  );
};

export const GddModal: React.FC<{ lang: Language; onClose: () => void }> = ({ lang, onClose }) => {
  const s = t(lang);
  return (
    <ModalShell title={s.gddAndPlan} lang={lang} onClose={onClose} wide>
      <div className="space-y-4 leading-relaxed">
        <div className="p-3.5 rounded bg-[#09080D]/80 border border-[#493477]/60">
          <div className="flex items-center gap-2 text-[#F0CF7B] font-bold mb-1">
            <BookOpen className="w-4 h-4" />
            <span>ملخص مستند التصميم (GDD) — PIRATE REBORN</span>
          </div>
          <p className="text-xs text-[#A7A2B5]">
            لعبة منصات وأكشن 2D بفن 16-بت مظلم (320×180 / 480×270). البطل <strong>روك</strong>، آخر ورثة مملكة <strong>أسترافال</strong> الغارقة، يواجه إرث الأميرال <strong>فير</strong> و<strong>قلب المدّ</strong> عبر 5 فصول و14 مرحلة وصولًا إلى النهاية «الوريث الأخير».
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 text-xs">
          <div className="p-3 rounded bg-[#09080D]/70 border border-[#493477]/40">
            <div className="font-bold text-[#EAE6F3] mb-1.5">الفصول الخمسة (14 مرحلة كاملة)</div>
            <ul className="space-y-1 text-[#A7A2B5]">
              <li>1. الشاطئ المنسي (1–3) · حارس الشاطئ والقبطان الغريق [قابل للعب]</li>
              <li>2. المملكة الصامتة (4–6) · حارس الساعة [قابل للعب]</li>
              <li>3. الخيانة (7–9) · الأميرال فير [قابل للعب]</li>
              <li>4. العرش المفقود (10–12) · حارس الفراغ [قابل للعب]</li>
              <li>5. المدّ الأخير (13–14) · قلب المدّ والختم الأبدي [قابل للعب]</li>
            </ul>
          </div>
          <div className="p-3 rounded bg-[#09080D]/70 border border-[#493477]/40">
            <div className="font-bold text-[#EAE6F3] mb-1.5">هيكلة مشروع Godot 4 المقترحة</div>
            <pre className="text-[11px] font-mono-num text-[#A7A2B5] overflow-x-auto" dir="ltr">
{`Pirate_Reborn/
  Assets/{Characters,Enemies,Tilesets,Audio}
  Scenes/{MainMenu,Player,Levels,Bosses,UI}
  Scripts/{Player,Enemies,Systems,Managers}
  Data/{Dialogues,Items,Levels}`}
            </pre>
          </div>
        </div>

        <div className="p-3 rounded bg-[#09080D]/70 border border-[#493477]/40 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#EAE6F3] mb-1">
            <Shield className="w-4 h-4 text-[#C7385B]" />
            <span>النسخة الكاملة (5 فصول · 14 مرحلة · 14 زعيمًا)</span>
          </div>
          <p className="text-[#A7A2B5]">
            تشمل النسخة الحالية جميع الفصول الخمسة والـ 14 مرحلة مع زعيم لكل مرحلة، المهارات النشطة (اندفاع الظل، لهب الفراغ، انفجار الطاقة، التحول الظلي)، نظام الارتداد والترقيات والطقس الديناميكي، قائمة المطور (622011)، ودعم التثبيت على شاشة الهاتف PWA.
          </p>
        </div>
      </div>
    </ModalShell>
  );
};

export const CreditsModal: React.FC<{ lang: Language; onClose: () => void }> = ({ lang, onClose }) => {
  const s = t(lang);
  return (
    <ModalShell title={s.credits} lang={lang} onClose={onClose}>
      <p className="text-sm text-[#EAE6F3] leading-relaxed">{s.creditsBody}</p>
      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 rounded bg-[#711E36] text-[#EAE6F3] text-xs font-bold cursor-pointer"
        >
          {s.close}
        </button>
      </div>
    </ModalShell>
  );
};
