import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Flame, Lock, Map, Maximize2, Minimize2, Play, RotateCcw, Settings, Skull, Swords, Terminal, Volume2, VolumeX } from 'lucide-react';
import { ACHIEVEMENTS_CATALOG, t } from '../game/i18n';
import { DifficultyMode, GraphicsQuality, Language, SaveData } from '../game/types';
import { AtmosphericParticles } from './AtmosphericParticles';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  lang: Language;
  saveData: SaveData;
  muted: boolean;
  difficulty: DifficultyMode;
  devUnlocked?: boolean;
  graphics?: GraphicsQuality;
  onToggleMute: () => void;
  onChangeDifficulty: (difficulty: DifficultyMode) => void;
  onNewGame: () => void;
  onContinue: () => void;
  onNewGamePlus: () => void;
  onStartBossRush: () => void;
  onOpenChapters: () => void;
  onOpenBestiary: () => void;
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
  onOpenDevMenu: () => void;
  onOpenGdd: () => void;
  onOpenCredits: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  saveData,
  muted,
  difficulty,
  devUnlocked = false,
  graphics = 'high',
  onToggleMute,
  onChangeDifficulty,
  onNewGame,
  onContinue,
  onNewGamePlus,
  onStartBossRush,
  onOpenChapters,
  onOpenBestiary,
  onOpenAchievements,
  onOpenSettings,
  onOpenDevMenu,
  onOpenGdd,
  onOpenCredits,
}) => {
  const s = t(lang);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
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
      // ignore if fullscreen or orientation lock is blocked by host iframe
    }
  };

  const hasProgress =
    saveData.unlockedLevel > 0 ||
    saveData.completedLevels.length > 0 ||
    saveData.coins > 0 ||
    Boolean(saveData.lastCheckpoint);

  const ngPlusLevel = saveData.ngPlusLevel ?? 0;
  const ngPlusUnlocked = saveData.completedLevels.includes(13) || devUnlocked || ngPlusLevel > 0;
  const bossRushUnlocked = saveData.completedLevels.length >= 1 || devUnlocked;
  const unlockedAchCount = (saveData.unlockedAchievements ?? []).length;

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="relative w-full h-full overflow-y-auto overflow-x-hidden bg-[#09080D] flex flex-col justify-between"
    >
      {/* Atmospheric Key-Art Backdrop with Slow Drift */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <img
          src="/src/assets/images/title_key_art_1795859347220.jpg"
          alt="Astraval Forgotten Shore"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-title-pan opacity-85"
        />
        {/* Measured Contrast Scrim keeping left/ship calm & readable */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09080D] via-[#09080D]/45 to-[#09080D]/70" />
        <div className="absolute inset-0 bg-gradient-to-l from-[#09080D]/80 via-transparent to-[#09080D]/75" />
        <AtmosphericParticles quality={graphics} variant="title" />
      </div>

      {/* Minimal Top Utility Bar (Developer Options, Audio Mute & Mobile Install) */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 pt-3.5">
        <div className="text-[10px] text-[#A7A2B5] tracking-wide font-mono-num truncate">
          ASTRAVAL · 5 CH · 14 STAGES{ngPlusLevel > 0 ? ` · NG+ LV.${ngPlusLevel}` : ''}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenDevMenu}
            title={s.devMenuTitle}
            className={`w-10 h-10 flex items-center justify-center rounded border text-xs font-bold transition-colors cursor-pointer ${
              devUnlocked
                ? 'border-[#8D6CE8]/85 bg-[#241D35]/90 text-[#D8B4FE] hover:bg-[#31264A]'
                : 'border-[#493477]/70 bg-[#171321]/85 text-[#EAE6F3] hover:border-[#8D6CE8] hover:text-[#D8B4FE]'
            }`}
            aria-label={s.devMenuTitle}
          >
            <Terminal className="w-4 h-4 text-[#D8B4FE] shrink-0" />
          </button>
          <PWAInstallButton lang={lang} compact />
          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? s.fullscreenExit : s.fullscreenEnter}
            aria-label={isFullscreen ? s.fullscreenExit : s.fullscreenEnter}
            className="w-10 h-10 flex items-center justify-center rounded border border-[#493477]/50 bg-[#171321]/80 text-[#EAE6F3] hover:border-[#F0CF7B] transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4 text-[#F0CF7B]" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={s.muteAll}
            className="w-10 h-10 flex items-center justify-center rounded border border-[#493477]/50 bg-[#171321]/80 text-[#EAE6F3] hover:border-[#A7A2B5] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-[#C7385B]" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Center / Hero Title Lockup over Calm Negative Space */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-2 text-center w-full max-w-xl mx-auto">
        {/* Bespoke Inline SVG Royal Emblem + Cutlass Crest */}
        <div className="mb-1 sm:mb-2 animate-subtle-float">
          <svg
            width="48"
            height="48"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-10 h-10 sm:w-12 sm:h-12 drop-shadow-[0_4px_18px_rgba(113,30,54,0.55)]"
          >
            <path
              d="M32 6L38 18L50 20L41 29L43 42L32 36L21 42L23 29L14 20L26 18L32 6Z"
              fill="#171321"
              stroke="#A7A2B5"
              strokeWidth="1.5"
            />
            <path
              d="M22 48L44 16M42 48L20 16"
              stroke="#711E36"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="32" cy="26" r="5" fill="#493477" stroke="#EAE6F3" strokeWidth="1.5" />
            <circle cx="32" cy="26" r="2" fill="#C7385B" />
          </svg>
        </div>

        <h1 className="font-display-en text-2xl sm:text-4xl font-extrabold tracking-[0.12em] text-[#EAE6F3] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
          PIRATE REBORN
        </h1>
        <p className="font-display-ar text-sm sm:text-lg text-[#C7385B] mt-0.5 tracking-wide font-bold drop-shadow">
          {s.titleSub}
        </p>

        {/* Compact Difficulty Segmented Selector */}
        <div className="mt-3 w-full max-w-[300px]">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#0D0A14]/90 border border-[#493477]/60 rounded">
            {([
              { id: 'normal' as DifficultyMode, label: s.diffNormal },
              { id: 'hard' as DifficultyMode, label: s.diffHard },
              { id: 'nightmare' as DifficultyMode, label: s.diffNightmare },
            ]).map((d) => {
              const active = difficulty === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeDifficulty(d.id)}
                  className={`py-1.5 px-2 rounded text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? d.id === 'nightmare'
                        ? 'bg-[#8E1E38] text-[#FFE8EE]'
                        : d.id === 'hard'
                        ? 'bg-[#711E36] text-[#EAE6F3]'
                        : 'bg-[#493477] text-[#EAE6F3]'
                      : 'text-[#A7A2B5] hover:text-[#EAE6F3]'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Action Cluster */}
        <div className="mt-2.5 flex flex-col items-center gap-2 w-full max-w-[300px] justify-center">
          {hasProgress ? (
            <>
              <button
                type="button"
                onClick={onContinue}
                className="w-full py-2.5 sm:py-3 px-6 bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] font-bold text-sm border border-[#C7385B]/70 rounded transition-all flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(113,30,54,0.45)] cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{s.continueGame}</span>
              </button>
              <button
                type="button"
                onClick={onNewGame}
                className="w-full py-2 px-5 bg-[#171321]/90 hover:bg-[#241D35] text-[#EAE6F3] font-semibold text-xs sm:text-sm border border-[#493477]/70 rounded transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{s.newGame}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onNewGame}
              className="w-full py-3 px-6 bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] font-bold text-base border border-[#C7385B]/70 rounded transition-all flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(113,30,54,0.5)] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{s.newGame}</span>
            </button>
          )}

          {/* Extra Endgame & Boss Rush Modes */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-1 gap-1.5">
            {ngPlusUnlocked && (
              <button
                type="button"
                onClick={onNewGamePlus}
                className="w-full py-2 px-4 bg-[#261630]/90 hover:bg-[#351F44] text-[#F0CF7B] font-bold text-xs border border-[#F0CF7B]/45 rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Flame className="w-3.5 h-3.5 text-[#F0CF7B]" />
                <span>{s.newGamePlusBtn}</span>
                {ngPlusLevel > 0 && (
                  <span className="font-mono-num text-[10px] text-[#EAE6F3]/80">
                    ({ngPlusLevel + 1})
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onStartBossRush}
              disabled={!bossRushUnlocked}
              title={bossRushUnlocked ? s.bossRushBtn : s.bossRushLocked}
              className={`w-full py-2 px-4 rounded text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                bossRushUnlocked
                  ? 'bg-[#1D1226]/90 hover:bg-[#2B1938] text-[#FF6B8B] border-[#C7385B]/55 cursor-pointer'
                  : 'bg-[#120F1A]/75 text-[#6D687D] border-[#493477]/35 cursor-not-allowed'
              }`}
            >
              {bossRushUnlocked ? (
                <Swords className="w-3.5 h-3.5 text-[#FF6B8B]" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-[#6D687D]" />
              )}
              <span>{s.bossRushBtn}</span>
            </button>
            {!bossRushUnlocked && (
              <p className="text-[10px] text-[#8E88A3]">{s.bossRushLocked}</p>
            )}
          </div>
        </div>

        {/* Secondary Clean Menu Links */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#A7A2B5]">
          <button
            type="button"
            onClick={onOpenChapters}
            className="text-[#F0CF7B] hover:text-[#FFF7EB] font-semibold transition-colors flex items-center gap-1 cursor-pointer py-1 whitespace-nowrap"
          >
            <Map className="w-3.5 h-3.5" />
            <span>{s.chaptersButton}</span>
          </button>
          <span className="text-[#493477]" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenBestiary}
            className="text-[#EAE6F3] hover:text-[#FF6B8B] font-semibold transition-colors flex items-center gap-1 cursor-pointer py-1 whitespace-nowrap"
          >
            <Skull className="w-3.5 h-3.5 text-[#C7385B]" />
            <span>{s.bestiary}</span>
          </button>
          <span className="text-[#493477]" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenAchievements}
            className="text-[#EAE6F3] hover:text-[#F0CF7B] font-semibold transition-colors flex items-center gap-1 cursor-pointer py-1 whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5 text-[#F0CF7B]" />
            <span>{s.achievementsTab}</span>
            <span className="font-mono-num text-[10px] text-[#A7A2B5]">
              ({unlockedAchCount}/{ACHIEVEMENTS_CATALOG.length})
            </span>
          </button>
          <span className="text-[#493477]" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="hover:text-[#EAE6F3] transition-colors flex items-center gap-1 cursor-pointer py-1 whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{s.settings}</span>
          </button>
          <span className="text-[#493477]" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenGdd}
            className="hover:text-[#EAE6F3] transition-colors flex items-center gap-1 cursor-pointer py-1 whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{s.gddAndPlan}</span>
          </button>
          <span className="text-[#493477]" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenCredits}
            className="hover:text-[#EAE6F3] transition-colors cursor-pointer py-1 whitespace-nowrap"
          >
            {s.credits}
          </button>
        </div>
      </div>

      {/* Single Flat Control Hint Line */}
      <div className="relative z-10 pb-3 px-3 text-center">
        <p className="text-[11px] text-[#A7A2B5]/85 tracking-wide leading-relaxed">
          {s.controlsHint}
        </p>
      </div>
    </div>
  );
};

