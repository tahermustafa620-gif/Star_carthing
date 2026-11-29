import { useEffect, useRef, useState } from 'react';
import { GameView } from './components/GameView';
import { ArchiveModal, ChaptersModal, CreditsModal, DevMenuModal, GddModal, SettingsModal } from './components/Modals';
import { OfflineIndicator } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio';
import {
  DevCheatsState,
  DevCommandAction,
  DialogueLine,
  DifficultyMode,
  GameScreenState,
  GameSettings,
  SaveData,
  TouchHudOffsets,
} from './game/types';

const SETTINGS_KEY = 'pirate_reborn_settings_v1';
const SAVE_KEY = 'pirate_reborn_save_v1';
const DEV_SECRET_CODE = '622011';

const DEFAULT_TOUCH_OFFSETS: TouchHudOffsets = {
  dpadX: 0,
  dpadY: 0,
  actionsX: 0,
  actionsY: 0,
};

const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.55,
  sfxVolume: 0.7,
  muted: false,
  screenShake: true,
  graphics: 'high',
  touchControls: 'auto',
  touchScale: 1.0,
  sensitivity: 1.0,
  language: 'ar',
  difficulty: 'normal',
  touchOffsets: { ...DEFAULT_TOUCH_OFFSETS },
};

const DEFAULT_UPGRADES = {
  bladeLevel: 0,
  vitalityLevel: 0,
  flameLevel: 0,
  agilityLevel: 0,
};

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 0,
  completedLevels: [],
  coins: 0,
  discoveredLore: [],
  inventory: [],
  doubleJumpUnlocked: false,
  upgrades: { ...DEFAULT_UPGRADES },
  encounteredEnemies: [],
  bestiaryKills: {},
  potions: 2,
  unlockedWeapons: ['rook_cutlass'],
  equippedWeapon: 'rook_cutlass',
  unlockedAchievements: [],
  stageRanks: {},
  ngPlusLevel: 0,
  totalParries: 0,
  totalCratesBroken: 0,
};

const DEFAULT_DEV_CHEATS: DevCheatsState = {
  godMode: false,
  oneHitKill: false,
  infiniteSkills: false,
  speedMultiplier: 1,
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (key === SAVE_KEY) {
      return {
        ...fallback,
        ...parsed,
        upgrades: { ...DEFAULT_UPGRADES, ...(parsed?.upgrades || {}) },
        encounteredEnemies: Array.isArray(parsed?.encounteredEnemies) ? parsed.encounteredEnemies : [],
        bestiaryKills: parsed?.bestiaryKills && typeof parsed.bestiaryKills === 'object' ? parsed.bestiaryKills : {},
        potions: typeof parsed?.potions === 'number' ? parsed.potions : DEFAULT_SAVE.potions,
        unlockedWeapons:
          Array.isArray(parsed?.unlockedWeapons) && parsed.unlockedWeapons.length > 0
            ? parsed.unlockedWeapons
            : [...(DEFAULT_SAVE.unlockedWeapons ?? ['rook_cutlass'])],
        equippedWeapon: parsed?.equippedWeapon || DEFAULT_SAVE.equippedWeapon,
        unlockedAchievements: Array.isArray(parsed?.unlockedAchievements) ? parsed.unlockedAchievements : [],
        stageRanks: parsed?.stageRanks && typeof parsed.stageRanks === 'object' ? parsed.stageRanks : {},
        ngPlusLevel: typeof parsed?.ngPlusLevel === 'number' ? parsed.ngPlusLevel : 0,
        totalParries: typeof parsed?.totalParries === 'number' ? parsed.totalParries : 0,
        totalCratesBroken: typeof parsed?.totalCratesBroken === 'number' ? parsed.totalCratesBroken : 0,
      };
    }
    if (key === SETTINGS_KEY) {
      return {
        ...fallback,
        ...parsed,
        difficulty: parsed?.difficulty || DEFAULT_SETTINGS.difficulty,
        touchOffsets: { ...DEFAULT_TOUCH_OFFSETS, ...(parsed?.touchOffsets || {}) },
      };
    }
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screenState, setScreenState] = useState<GameScreenState>('TITLE_MENU');
  const [settings, setSettings] = useState<GameSettings>(() => loadJson(SETTINGS_KEY, DEFAULT_SETTINGS));
  const [saveData, setSaveData] = useState<SaveData>(() => loadJson(SAVE_KEY, DEFAULT_SAVE));
  const [dialogueHistory, setDialogueHistory] = useState<DialogueLine[]>([]);
  const [devUnlocked, setDevUnlocked] = useState(false);
  const [devCheats, setDevCheats] = useState<DevCheatsState>(DEFAULT_DEV_CHEATS);
  const [touchEditorOpen, setTouchEditorOpen] = useState(false);
  const devActionRunnerRef = useRef<((action: DevCommandAction) => void) | null>(null);
  const pendingDevActionRef = useRef<DevCommandAction | null>(null);
  const codeBufferRef = useRef('');

  const [startConfig, setStartConfig] = useState<{
    levelIndex: number;
    fromCheckpoint: boolean;
    mode?: 'story' | 'boss_rush';
    nonce: number;
  }>({
    levelIndex: 0,
    fromCheckpoint: false,
    mode: 'story',
    nonce: 0,
  });

  const [activeModal, setActiveModal] = useState<
    | null
    | 'chapters'
    | 'settings'
    | 'gdd'
    | 'credits'
    | 'archive_inv'
    | 'archive_bestiary'
    | 'archive_achievements'
    | 'archive_hist'
    | 'dev'
  >(null);

  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    soundEngine.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  // Global keyboard listener for secret Developer Code "622011"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        const nextBuf = (codeBufferRef.current + e.key).slice(-DEV_SECRET_CODE.length);
        codeBufferRef.current = nextBuf;
        if (nextBuf === DEV_SECRET_CODE) {
          codeBufferRef.current = '';
          soundEngine.unlock();
          soundEngine.playCheckpoint();
          setDevUnlocked(true);
          setActiveModal('dev');
        }
      } else if (e.key.length === 1) {
        codeBufferRef.current = '';
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSaveUpdate = (next: SaveData) => {
    setSaveData(next);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleNewGame = () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    const freshSave: SaveData = { ...DEFAULT_SAVE };
    handleSaveUpdate(freshSave);
    setDialogueHistory([]);
    setTouchEditorOpen(false);
    setStartConfig((prev) => ({ levelIndex: 0, fromCheckpoint: false, mode: 'story', nonce: prev.nonce + 1 }));
    setScreenState('PLAYING');
  };

  const handleContinue = () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    const lvl = saveData.lastCheckpoint?.levelIndex ?? saveData.unlockedLevel ?? 0;
    const useCp = Boolean(saveData.lastCheckpoint);
    setTouchEditorOpen(false);
    setStartConfig((prev) => ({ levelIndex: lvl, fromCheckpoint: useCp, mode: 'story', nonce: prev.nonce + 1 }));
    setScreenState('PLAYING');
  };

  const handleNewGamePlus = () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    const nextNgSave: SaveData = {
      ...saveData,
      unlockedLevel: 0,
      completedLevels: [],
      lastCheckpoint: undefined,
      ngPlusLevel: (saveData.ngPlusLevel ?? 0) + 1,
      potions: Math.max(2, saveData.potions ?? 2),
    };
    handleSaveUpdate(nextNgSave);
    setDialogueHistory([]);
    setTouchEditorOpen(false);
    setStartConfig((prev) => ({ levelIndex: 0, fromCheckpoint: false, mode: 'story', nonce: prev.nonce + 1 }));
    setScreenState('PLAYING');
  };

  const handleStartBossRush = () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    setTouchEditorOpen(false);
    setStartConfig((prev) => ({ levelIndex: 0, fromCheckpoint: false, mode: 'boss_rush', nonce: prev.nonce + 1 }));
    setScreenState('PLAYING');
  };

  const handleReturnTitle = () => {
    soundEngine.playUiClick();
    soundEngine.setMusicMood('none');
    setTouchEditorOpen(false);
    setScreenState('TITLE_MENU');
  };

  // Enter / Space on Title Screen starts or continues
  useEffect(() => {
    if (screenState !== 'TITLE_MENU' || activeModal !== null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        const hasProgress =
          saveData.unlockedLevel > 0 ||
          saveData.completedLevels.length > 0 ||
          saveData.coins > 0 ||
          Boolean(saveData.lastCheckpoint);
        if (hasProgress) {
          handleContinue();
        } else {
          handleNewGame();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleClearSave = () => {
    const fresh = { ...DEFAULT_SAVE };
    handleSaveUpdate(fresh);
    setDialogueHistory([]);
  };

  const toggleMute = () => {
    soundEngine.unlock();
    setSettings((s) => ({ ...s, muted: !s.muted }));
  };

  const handleChangeDifficulty = (difficulty: DifficultyMode) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    setSettings((s) => ({ ...s, difficulty }));
  };

  const handleUnlockDevCode = (code: string): boolean => {
    if (code === DEV_SECRET_CODE) {
      soundEngine.unlock();
      soundEngine.playCheckpoint();
      setDevUnlocked(true);
      setActiveModal('dev');
      return true;
    }
    return false;
  };

  const handleRunDevAction = (action: DevCommandAction) => {
    soundEngine.playUiClick();
    if (devActionRunnerRef.current) {
      devActionRunnerRef.current(action);
      if (action.type === 'warp_level' || action.type === 'trigger_shadow_form') {
        setActiveModal(null);
      }
      return;
    }
    if (action.type === 'warp_level') {
      setActiveModal(null);
      if (action.toBoss) {
        pendingDevActionRef.current = action;
      }
      setStartConfig((prev) => ({
        levelIndex: action.levelIndex,
        fromCheckpoint: false,
        mode: 'story',
        nonce: prev.nonce + 1,
      }));
      setScreenState('PLAYING');
    } else if (action.type === 'add_coins') {
      handleSaveUpdate({ ...saveData, coins: saveData.coins + action.amount });
    } else if (action.type === 'max_upgrades') {
      handleSaveUpdate({
        ...saveData,
        upgrades: { bladeLevel: 3, vitalityLevel: 3, flameLevel: 3, agilityLevel: 3 },
      });
    } else if (action.type === 'unlock_double_jump') {
      const nextInv = saveData.inventory.includes('tide_crest')
        ? saveData.inventory
        : [...saveData.inventory, 'tide_crest'];
      handleSaveUpdate({ ...saveData, doubleJumpUnlocked: true, inventory: nextInv });
    }
  };

  return (
    <div className="w-screen h-[100dvh] bg-[#09080D] overflow-hidden">
      <main className="relative w-full h-full overflow-hidden bg-[#09080D]">
      {screenState === 'TITLE_MENU' ? (
        <TitleScreen
          lang={settings.language}
          saveData={saveData}
          muted={settings.muted}
          difficulty={settings.difficulty ?? 'normal'}
          devUnlocked={devUnlocked}
          graphics={settings.graphics}
          onToggleMute={toggleMute}
          onChangeDifficulty={handleChangeDifficulty}
          onNewGame={handleNewGame}
          onContinue={handleContinue}
          onNewGamePlus={handleNewGamePlus}
          onStartBossRush={handleStartBossRush}
          onOpenChapters={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal('chapters');
          }}
          onOpenBestiary={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal('archive_bestiary');
          }}
          onOpenAchievements={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal('archive_achievements');
          }}
          onOpenSettings={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal('settings');
          }}
          onOpenDevMenu={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal('dev');
          }}
          onOpenGdd={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal('gdd');
          }}
          onOpenCredits={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal('credits');
          }}
        />
      ) : (
        <GameView
          screenState={screenState}
          settings={settings}
          saveData={saveData}
          startConfig={startConfig}
          devUnlocked={devUnlocked}
          devCheats={devCheats}
          touchEditorOpen={touchEditorOpen}
          onScreenStateChange={setScreenState}
          onSaveUpdate={handleSaveUpdate}
          onUpdateSettings={setSettings}
          onDialogueAppend={(lines) =>
            setDialogueHistory((prev) => [...prev, ...lines])
          }
          onOpenSettings={() => setActiveModal('settings')}
          onOpenArchive={(tab) =>
            setActiveModal(
              tab === 'inventory'
                ? 'archive_inv'
                : tab === 'bestiary'
                ? 'archive_bestiary'
                : tab === 'achievements'
                ? 'archive_achievements'
                : 'archive_hist'
            )
          }
          onOpenDevMenu={() => setActiveModal('dev')}
          onOpenTouchEditor={() => {
            setActiveModal(null);
            setTouchEditorOpen(true);
          }}
          onCloseTouchEditor={() => setTouchEditorOpen(false)}
          onRegisterDevRunner={(runner) => {
            devActionRunnerRef.current = runner;
            if (runner && pendingDevActionRef.current) {
              const pending = pendingDevActionRef.current;
              pendingDevActionRef.current = null;
              runner(pending);
            }
          }}
          onToggleMute={toggleMute}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          devUnlocked={devUnlocked}
          inGame={screenState !== 'TITLE_MENU'}
          onChange={setSettings}
          onClearSave={handleClearSave}
          onUnlockDevCode={handleUnlockDevCode}
          onOpenDevMenu={() => setActiveModal('dev')}
          onOpenTouchEditor={() => {
            setActiveModal(null);
            setTouchEditorOpen(true);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'dev' && (
        <DevMenuModal
          lang={settings.language}
          devUnlocked={devUnlocked}
          cheats={devCheats}
          inGame={screenState !== 'TITLE_MENU'}
          onUnlockDevCode={handleUnlockDevCode}
          onCheatsChange={setDevCheats}
          onRunAction={handleRunDevAction}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'chapters' && (
        <ChaptersModal
          lang={settings.language}
          saveData={saveData}
          devUnlocked={devUnlocked}
          onSelectStage={(levelIndex) => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            setActiveModal(null);
            setTouchEditorOpen(false);
            setStartConfig((prev) => ({ levelIndex, fromCheckpoint: false, mode: 'story', nonce: prev.nonce + 1 }));
            setScreenState('PLAYING');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'gdd' && (
        <GddModal lang={settings.language} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'credits' && (
        <CreditsModal lang={settings.language} onClose={() => setActiveModal(null)} />
      )}

      {(activeModal === 'archive_inv' ||
        activeModal === 'archive_bestiary' ||
        activeModal === 'archive_achievements' ||
        activeModal === 'archive_hist') && (
        <ArchiveModal
          lang={settings.language}
          inventoryIds={saveData.inventory}
          loreIds={saveData.discoveredLore}
          encounteredEnemies={saveData.encounteredEnemies ?? []}
          bestiaryKills={saveData.bestiaryKills ?? {}}
          unlockedAchievements={saveData.unlockedAchievements ?? []}
          dialogueHistory={dialogueHistory}
          initialTab={
            activeModal === 'archive_inv'
              ? 'inventory'
              : activeModal === 'archive_bestiary'
              ? 'bestiary'
              : activeModal === 'archive_achievements'
              ? 'achievements'
              : 'history'
          }
          onClose={() => setActiveModal(null)}
        />
      )}

      <OfflineIndicator lang={settings.language} />
      </main>
    </div>
  );
}

