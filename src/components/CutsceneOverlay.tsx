import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward, Film } from 'lucide-react';
import { t } from '../game/i18n';
import { CutsceneSceneDef, CutsceneVisualTheme, DialogueLine, Language } from '../game/types';

interface CutsceneOverlayProps {
  scene: CutsceneSceneDef;
  lang: Language;
  onFinish: () => void;
}

const SceneArtwork: React.FC<{ theme: CutsceneVisualTheme; lineIndex: number }> = ({
  theme,
  lineIndex,
}) => {
  const pulseShift = (lineIndex % 3) * 6;

  if (theme === 'awakening_shore') {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
        <defs>
          <linearGradient id="cs_shore_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#07050C" />
            <stop offset="56%" stopColor="#1B1330" />
            <stop offset="100%" stopColor="#3B162C" />
          </linearGradient>
          <radialGradient id="cs_moon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7EB" stopOpacity="0.98" />
            <stop offset="55%" stopColor="#9A78F5" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#09080D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="640" height="240" fill="url(#cs_shore_sky)" />
        <circle cx={490 - pulseShift} cy="64" r="68" fill="url(#cs_moon)" />
        <circle cx={490 - pulseShift} cy="64" r="24" fill="#FFF7EB" />
        {/* Lightning & distant storm ridges */}
        <path d="M0 165 L90 130 L170 154 L265 118 L380 158 L490 128 L640 164 L640 240 L0 240 Z" fill="#120E1D" />
        {/* Distant ruined lighthouse */}
        <path d="M535 162 L548 84 L562 84 L574 162 Z" fill="#171321" stroke="#6E4BB8" strokeWidth="1.5" />
        <rect x="546" y="74" width="18" height="10" fill="#29203D" />
        <circle cx="555" cy="79" r="7" fill="#F7DC88" opacity="0.9">
          <animate attributeName="opacity" values="0.45;0.98;0.45" dur="2.6s" repeatCount="indefinite" />
        </circle>
        {/* Broken galleon mast silhouette */}
        <path d="M74 176 L152 152 L202 178 Z" fill="#0B0912" />
        <line x1="128" y1="164" x2="112" y2="76" stroke="#241D35" strokeWidth="4" />
        <line x1="92" y1="104" x2="148" y2="96" stroke="#241D35" strokeWidth="3" />
        {/* Dark sea waves */}
        <path d="M0 178 Q120 166 240 178 T480 178 T640 178 L640 240 L0 240 Z" fill="#0E0B18" />
        <path d="M0 192 Q90 183 180 192 T360 192 T540 192 T640 192 L640 240 L0 240 Z" fill="#19132B" opacity="0.9">
          <animateTransform attributeName="transform" type="translate" values="-12 0;12 0;-12 0" dur="3.8s" repeatCount="indefinite" />
        </path>
        {/* Rook silhouette & dramatic crimson scarf */}
        <rect x="292" y="136" width="16" height="34" fill="#07060B" />
        <circle cx="300" cy="128" r="8" fill="#07060B" />
        <path d="M294 137 L256 144 L264 154 L296 145 Z" fill="#C7385B">
          <animateTransform attributeName="transform" type="rotate" values="-4 295 140;5 295 140;-4 295 140" dur="2s" repeatCount="indefinite" />
        </path>
        <line x1="308" y1="150" x2="344" y2="132" stroke="#D8B4FE" strokeWidth="3" />
        <circle cx="326" cy="141" r="18" fill="#9A78F5" opacity="0.28" />
      </svg>
    );
  }

  if (theme === 'mira_lighthouse') {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
        <defs>
          <linearGradient id="cs_mira_bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D0A16" />
            <stop offset="65%" stopColor="#261A3E" />
            <stop offset="100%" stopColor="#141022" />
          </linearGradient>
        </defs>
        <rect width="640" height="240" fill="url(#cs_mira_bg)" />
        <polygon points="150,74 640,16 640,170" fill="#F0CF7B" opacity="0.18">
          <animate attributeName="opacity" values="0.1;0.24;0.1" dur="3.2s" repeatCount="indefinite" />
        </polygon>
        <path d="M116 204 L132 74 L168 74 L184 204 Z" fill="#1B152A" stroke="#F0CF7B" strokeWidth="1.5" strokeOpacity="0.6" />
        <circle cx="150" cy="68" r="11" fill="#F7DC88" />
        <rect x="0" y="196" width="640" height="44" fill="#0B0912" />
        <rect x="274" y="150" width="14" height="46" fill="#2A1D42" />
        <circle cx="281" cy="142" r="7" fill="#EAE6F3" />
        <rect x="267" y="158" width="7" height="14" fill="#F7DC88" />
        <rect x="362" y="152" width="15" height="44" fill="#07060B" />
        <circle cx="369" cy="144" r="7" fill="#07060B" />
        <path d="M376 154 L406 160 L398 168 L374 160 Z" fill="#C7385B" />
      </svg>
    );
  }

  if (theme === 'ghost_galleon') {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
        <rect width="640" height="240" fill="#08070F" />
        <ellipse cx="320" cy="116" rx="195" ry="78" fill="#5BA39E" opacity="0.16" />
        <path d="M180 174 L204 38 L296 76 L282 158 Z" fill="#182532" stroke="#5BA39E" strokeWidth="1.4" opacity="0.78" />
        <path d="M340 166 L354 28 L464 74 L444 156 Z" fill="#17202D" stroke="#8D6CE8" strokeWidth="1.4" opacity="0.8" />
        {/* Spectral Captain Shadow Behind Signet */}
        <path d="M276 172 L292 78 L320 60 L348 78 L364 172 Z" fill="#121420" opacity="0.75" />
        <circle cx="320" cy="116" r="38" fill="#F0CF7B" opacity="0.18">
          <animate attributeName="r" values="32;42;32" dur="2.5s" repeatCount="indefinite" />
        </circle>
        <circle cx="320" cy="116" r="18" fill="none" stroke="#F7DC88" strokeWidth="5" />
        <polygon points="320,91 327,101 313,101" fill="#D8B4FE" />
        <path d="M84 176 L556 176 L512 222 L128 222 Z" fill="#100D1B" stroke="#493477" strokeWidth="1.5" />
      </svg>
    );
  }

  if (theme === 'clocktower') {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
        <rect width="640" height="240" fill="#090712" />
        <g transform="translate(320 118)">
          <circle r="86" fill="#14101F" stroke="#F0CF7B" strokeWidth="4" strokeDasharray="16 8">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="16s" repeatCount="indefinite" />
          </circle>
          <circle r="54" fill="#110E1A" stroke="#8D6CE8" strokeWidth="3" strokeDasharray="10 6">
            <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="10s" repeatCount="indefinite" />
          </circle>
          <line x1="0" y1="0" x2="0" y2="-40" stroke="#F7DC88" strokeWidth="3.5" />
          <line x1="0" y1="0" x2="28" y2="16" stroke="#C7385B" strokeWidth="3" />
          <circle r="6" fill="#F7DC88" />
        </g>
        {/* Towering Horned Clock Automaton Silhouette */}
        <path d="M270 198 L286 106 L306 94 L320 104 L334 94 L354 106 L370 198 Z" fill="#0D0B14" stroke="#F0CF7B" strokeWidth="1.2" strokeOpacity="0.65" />
        <rect x="308" y="114" width="6" height="4" fill="#FF2E54" />
        <rect x="326" y="114" width="6" height="4" fill="#FF2E54" />
        <rect x="0" y="196" width="640" height="44" fill="#0D0A16" />
      </svg>
    );
  }

  if (theme === 'crimson_citadel') {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
        <defs>
          <linearGradient id="cs_crimson" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#12050B" />
            <stop offset="55%" stopColor="#4A1024" />
            <stop offset="100%" stopColor="#09080D" />
          </linearGradient>
        </defs>
        <rect width="640" height="240" fill="url(#cs_crimson)" />
        <path d="M84 210 L84 88 L116 88 L116 116 L146 116 L146 76 L186 76 L186 210 Z" fill="#150810" />
        <path d="M454 210 L454 76 L494 76 L494 116 L524 116 L524 88 L556 88 L556 210 Z" fill="#150810" />
        <circle cx="320" cy="112" r="64" fill="#C7385B" opacity="0.26">
          <animate attributeName="opacity" values="0.16;0.38;0.16" dur="2s" repeatCount="indefinite" />
        </circle>
        {/* Imposing Admiral Silhouette with Tricorne & Dual Sabres */}
        <path d="M262 198 L280 96 L300 84 L340 84 L360 96 L378 198 Z" fill="#12060E" stroke="#FF6B8B" strokeWidth="1.4" strokeOpacity="0.6" />
        <path d="M294 84 L320 64 L346 84 Z" fill="#711E36" />
        <rect x="309" y="96" width="6" height="3" fill="#FF2E54" />
        <rect x="325" y="96" width="6" height="3" fill="#FF2E54" />
        <line x1="258" y1="158" x2="382" y2="62" stroke="#FF6B8B" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="382" y1="158" x2="258" y2="62" stroke="#F7DC88" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="0" y="198" width="640" height="42" fill="#09080D" />
      </svg>
    );
  }

  if (theme === 'void_throne') {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
        <rect width="640" height="240" fill="#07050D" />
        <ellipse cx="320" cy="115" rx="156" ry="78" fill="#6E4BB8" opacity="0.25" />
        <path d="M270 198 L280 68 L302 48 L320 64 L338 48 L360 68 L370 198 Z" fill="#151020" stroke="#8D6CE8" strokeWidth="2.2" />
        <polygon points="214,126 232,100 244,132" fill="#9A78F5" opacity="0.78" />
        <polygon points="424,120 406,92 396,128" fill="#FF6B8B" opacity="0.72" />
        <path d="M290 98 L300 76 L320 90 L340 76 L350 98 Z" fill="#F7DC88">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2.6s" repeatCount="indefinite" />
        </path>
        <rect x="307" y="114" width="8" height="4" fill="#D8B4FE" />
        <rect x="325" y="114" width="8" height="4" fill="#D8B4FE" />
        <rect x="0" y="196" width="640" height="44" fill="#09080D" />
      </svg>
    );
  }

  if (theme === 'eternal_seal') {
    return (
      <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
        <defs>
          <linearGradient id="cs_dawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#120E24" />
            <stop offset="52%" stopColor="#3B295E" />
            <stop offset="100%" stopColor="#C89352" />
          </linearGradient>
        </defs>
        <rect width="640" height="240" fill="url(#cs_dawn)" />
        <circle cx="320" cy="156" r="88" fill="#F7DC88" opacity="0.36">
          <animate attributeName="r" values="80;94;80" dur="3.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="320" cy="156" r="42" fill="#FFF7EB" opacity="0.86" />
        <circle cx="320" cy="110" r="25" fill="none" stroke="#F7DC88" strokeWidth="3.5" />
        <path d="M320 78 L328 110 L320 142 L312 110 Z" fill="#D8B4FE" />
        <rect x="0" y="178" width="640" height="62" fill="#121426" />
        <line x1="150" y1="194" x2="490" y2="194" stroke="#F7DC88" strokeWidth="2.5" opacity="0.7" />
      </svg>
    );
  }

  // boss_omen — Imposing Horned Boss Abyssal Halo Reveal
  return (
    <svg viewBox="0 0 640 240" className="w-full h-full object-cover animate-pr-cs-kenburns">
      <defs>
        <radialGradient id="cs_boss_aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C7385B" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#493477" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#07050B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="240" fill="#07050B" />
      <circle cx="320" cy="116" r="108" fill="url(#cs_boss_aura)" />
      <circle cx="320" cy="116" r="64" fill="none" stroke="#FF6B8B" strokeWidth="2.2" strokeDasharray="10 6">
        <animateTransform attributeName="transform" type="rotate" from="0 320 116" to="360 320 116" dur="14s" repeatCount="indefinite" />
      </circle>
      {/* Towering Boss Crown + Cloak Silhouette */}
      <path d="M254 198 L272 92 L292 58 L308 82 L320 48 L332 82 L348 58 L368 92 L386 198 Z" fill="#130E1E" stroke="#9A78F5" strokeWidth="1.8" />
      <rect x="304" y="102" width="10" height="4" fill="#FF2E54" />
      <rect x="326" y="102" width="10" height="4" fill="#FF2E54" />
      <circle cx="320" cy="136" r="11" fill="#711E36" stroke="#F7DC88" strokeWidth="1.5" />
      <rect x="0" y="196" width="640" height="44" fill="#050408" />
    </svg>
  );
};

const renderSpeakerAvatar = (current: DialogueLine) => {
  const speakerName = current.speakerAr;
  const portraitSrc =
    current.speakerId === 'rook'
      ? '/src/assets/images/rook_portrait_1795859347981.jpg'
      : current.speakerId === 'mira'
      ? '/src/assets/images/mira_portrait_1795859348648.jpg'
      : null;

  if (portraitSrc) {
    return (
      <img
        src={portraitSrc}
        alt={speakerName}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    );
  }

  if (current.speakerId === 'veyr') {
    return (
      <svg viewBox="0 0 40 40" className="w-12 h-12">
        <rect x="7" y="7" width="26" height="5" fill="#711E36" />
        <rect x="17" y="4" width="6" height="4" fill="#F7DC88" />
        <rect x="12" y="12" width="16" height="14" fill="#DECFC8" />
        <rect x="14" y="16" width="4" height="3" fill="#FF2E54" />
        <rect x="22" y="16" width="4" height="3" fill="#FF2E54" />
        <rect x="10" y="26" width="20" height="10" fill="#471021" />
      </svg>
    );
  }

  if (current.speakerId === 'heart' || current.speakerId === 'void' || current.speakerId === 'warden') {
    return (
      <svg viewBox="0 0 40 40" className="w-12 h-12">
        <rect x="8" y="4" width="4" height="11" fill={current.speakerId === 'heart' ? '#5BA39E' : '#8D6CE8'} />
        <rect x="28" y="4" width="4" height="11" fill={current.speakerId === 'heart' ? '#5BA39E' : '#8D6CE8'} />
        <rect x="12" y="11" width="16" height="15" fill="#171321" />
        <rect x="14" y="16" width="4" height="3" fill="#FF6B8B" />
        <rect x="22" y="16" width="4" height="3" fill="#FF6B8B" />
        <rect x="11" y="26" width="18" height="10" fill="#493477" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" className="w-10 h-10">
      <circle cx="20" cy="20" r="10" fill="#171321" stroke="#F0CF7B" strokeWidth="1.5" />
      <path d="M20 11L24 20L20 29L16 20Z" fill="#C7385B" />
    </svg>
  );
};

export const CutsceneOverlay: React.FC<CutsceneOverlayProps> = ({ scene, lang, onFinish }) => {
  const [index, setIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const s = t(lang);

  const lines = scene.lines;
  const current = lines[index];
  const fullText = current ? (lang === 'ar' ? current.textAr : current.textEn) : '';
  const speakerName = current ? (lang === 'ar' ? current.speakerAr : current.speakerEn) : '';

  useEffect(() => {
    setIndex(0);
    setVisibleChars(0);
  }, [scene]);

  useEffect(() => {
    setVisibleChars(0);
  }, [index]);

  useEffect(() => {
    if (!current) onFinish();
  }, [current, onFinish]);

  useEffect(() => {
    if (!current) return;
    if (visibleChars >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setVisibleChars((c) => c + 1);
    }, 16);
    return () => window.clearTimeout(timer);
  }, [visibleChars, fullText, current]);

  const advance = () => {
    if (!current) {
      onFinish();
      return;
    }
    if (visibleChars < fullText.length) {
      setVisibleChars(fullText.length);
      return;
    }
    if (index + 1 < lines.length) {
      setIndex(index + 1);
    } else {
      onFinish();
    }
  };

  const advanceRef = React.useRef(advance);
  advanceRef.current = advance;
  const finishRef = React.useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finishRef.current();
        return;
      }
      if (
        e.code === 'Enter' ||
        e.code === 'Space' ||
        e.code === 'KeyE' ||
        e.code === 'KeyJ' ||
        e.code === 'KeyZ'
      ) {
        e.preventDefault();
        e.stopPropagation();
        advanceRef.current();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  if (!current) return null;

  const bossBadge = lang === 'ar' ? scene.bossBadgeAr : scene.bossBadgeEn;
  const moodGlow =
    current.mood === 'danger'
      ? 'border-[#C7385B]/85 shadow-[0_0_45px_rgba(199,56,91,0.3)]'
      : current.mood === 'memory'
      ? 'border-[#F0CF7B]/75 shadow-[0_0_45px_rgba(240,207,123,0.22)]'
      : 'border-[#6E4BB8]/85 shadow-[0_0_45px_rgba(110,75,184,0.28)]';

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onClick={advance}
      className="absolute inset-0 z-40 flex flex-col justify-between bg-[#050408]/96 select-none cursor-pointer"
    >
      {/* Top Cinema Letterbox Bar */}
      <div className="w-full bg-[#030206] border-b border-[#493477]/55 px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#711E36]/45 border border-[#C7385B]/65 text-[10px] font-bold text-[#FF6B8B] shrink-0">
            <Film className="w-3 h-3" />
            <span>{s.cutsceneTag}</span>
          </span>
          <div className="truncate">
            <h2 className="font-display-ar font-bold text-xs text-[#F0CF7B] truncate">
              {lang === 'ar' ? scene.titleAr : scene.titleEn}
            </h2>
            {(scene.subtitleAr || scene.subtitleEn) && (
              <p className="text-[10px] text-[#A7A2B5] truncate">
                {lang === 'ar' ? scene.subtitleAr : scene.subtitleEn}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFinish();
          }}
          className="px-2.5 py-1.5 rounded bg-[#171321] hover:bg-[#29203D] border border-[#493477] text-[#EAE6F3] text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <FastForward className="w-3 h-3 text-[#F0CF7B]" />
          <span>{s.skipCutscene}</span>
        </button>
      </div>

      {/* Center Animated Scene Stage with Fog & Embers */}
      <div className="flex-1 flex flex-col items-center justify-center px-3 py-2 min-h-0">
        <div className={`relative w-full max-w-[560px] aspect-[16/10] max-h-[42dvh] rounded border bg-[#09080D] overflow-hidden transition-colors ${moodGlow}`}>
          <SceneArtwork theme={scene.theme} lineIndex={index} />

          {/* Drifting atmospheric mist */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#09080D] via-[#493477]/20 to-transparent animate-pr-fog" />

          {/* Rising embers */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {[12, 28, 46, 68, 84].map((leftPct, idx) => (
              <span
                key={idx}
                className="animate-pr-cs-ember absolute bottom-2 w-1 h-1 rounded-xs bg-[#FF6B8B]/75"
                style={{
                  left: `${leftPct}%`,
                  animationDelay: `${idx * 0.45}s`,
                  animationDuration: `${2.2 + (idx % 3) * 0.6}s`,
                }}
              />
            ))}
          </div>

          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_55px_rgba(5,4,8,0.88)]" />

          {/* Imposing Boss Crest Banner when introducing a Boss */}
          {bossBadge && (
            <div className="pointer-events-none absolute top-2.5 inset-x-3 flex justify-center">
              <div className="px-3 py-1 rounded-sm bg-[#09080D]/85 border border-[#C7385B]/80 text-[11px] font-display-ar font-extrabold text-[#FF6B8B] tracking-wide shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
                {bossBadge}
              </div>
            </div>
          )}

          {/* Sharp rectangular scene progress segments */}
          <div className="absolute bottom-2 inset-x-3 flex items-center justify-center gap-1">
            {lines.map((ln, i) => (
              <span
                key={ln.id}
                className={`h-1 rounded-xs transition-all ${
                  i === index
                    ? 'w-5 bg-[#F0CF7B]'
                    : i < index
                    ? 'w-2 bg-[#8D6CE8]'
                    : 'w-2 bg-[#29203D]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Cinema Letterbox Bar + Typewriter Subtitles */}
      <div className="w-full bg-[#030206] border-t border-[#493477]/55 px-3 py-3 flex justify-center">
        <div className="w-full max-w-[640px] bg-[#0B0912] border border-[#493477]/80 rounded-lg p-3 flex items-start gap-3">
          <div className="w-14 h-14 shrink-0 rounded border border-[#711E36] bg-[#171321] overflow-hidden flex items-center justify-center">
            {renderSpeakerAvatar(current)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-display-ar font-bold text-sm text-[#F0CF7B] truncate">
                {speakerName}
              </span>
              <span className="text-[11px] text-[#A7A2B5] font-mono-num shrink-0">
                {index + 1}/{lines.length}
              </span>
            </div>
            <p className="text-xs text-[#EAE6F3] leading-relaxed min-h-[2.75rem]">
              {fullText.slice(0, visibleChars)}
            </p>
            <div className="mt-1.5 flex items-center justify-end text-[11px] text-[#A7A2B5] gap-1">
              <span>{s.continueCutscene}</span>
              {lang === 'ar' ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
