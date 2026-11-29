import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { t } from '../game/i18n';
import { DialogueLine, Language } from '../game/types';

interface DialogueBoxProps {
  lines: DialogueLine[];
  lang: Language;
  onFinish: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({ lines, lang, onFinish }) => {
  const [index, setIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const s = t(lang);

  const current = lines[index];
  const fullText = current ? (lang === 'ar' ? current.textAr : current.textEn) : '';
  const speakerName = current ? (lang === 'ar' ? current.speakerAr : current.speakerEn) : '';

  useEffect(() => {
    setIndex(0);
    setVisibleChars(0);
  }, [lines]);

  useEffect(() => {
    setVisibleChars(0);
  }, [index]);

  useEffect(() => {
    if (!current) {
      onFinish();
    }
  }, [current, onFinish]);

  useEffect(() => {
    if (!current) return;
    if (visibleChars >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setVisibleChars((c) => c + 1);
    }, 18);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (
        e.code === 'Enter' ||
        e.code === 'Space' ||
        e.code === 'KeyE' ||
        e.code === 'KeyJ' ||
        e.code === 'KeyZ' ||
        e.code === 'Escape'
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

  const portraitSrc =
    current.speakerId === 'rook'
      ? '/src/assets/images/rook_portrait_1795859347981.jpg'
      : current.speakerId === 'mira'
      ? '/src/assets/images/mira_portrait_1795859348648.jpg'
      : null;

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onClick={advance}
      className="absolute inset-0 z-30 flex items-end justify-center p-3 cursor-pointer select-none bg-[#050408]/35"
    >
      <div className="w-full max-w-[560px] bg-[#09080D]/95 border border-[#493477] rounded-lg shadow-[0_12px_36px_rgba(0,0,0,0.9)] p-3 flex items-start gap-3">
        {/* Character Portrait */}
        <div className="w-14 h-14 shrink-0 rounded border border-[#711E36] bg-[#171321] overflow-hidden flex items-center justify-center">
          {portraitSrc ? (
            <img
              src={portraitSrc}
              alt={speakerName}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : current.speakerId === 'captain' ? (
            <svg viewBox="0 0 40 40" className="w-11 h-11">
              <rect x="8" y="6" width="24" height="6" fill="#493477" />
              <rect x="12" y="12" width="16" height="14" fill="#B8B0C2" />
              <rect x="15" y="16" width="3" height="3" fill="#5BA39E" />
              <rect x="22" y="16" width="3" height="3" fill="#5BA39E" />
              <rect x="10" y="26" width="20" height="10" fill="#711E36" />
            </svg>
          ) : current.speakerId === 'warden' ? (
            <svg viewBox="0 0 40 40" className="w-11 h-11">
              <rect x="8" y="5" width="4" height="9" fill="#FF6B8B" />
              <rect x="28" y="5" width="4" height="9" fill="#FF6B8B" />
              <rect x="11" y="10" width="18" height="16" fill="#2E2A42" />
              <rect x="14" y="16" width="5" height="3" fill="#D6C4FF" />
              <rect x="21" y="16" width="5" height="3" fill="#D6C4FF" />
              <rect x="9" y="26" width="22" height="10" fill="#493477" />
            </svg>
          ) : current.speakerId === 'clock' ? (
            <svg viewBox="0 0 40 40" className="w-11 h-11">
              <circle cx="20" cy="18" r="11" fill="#2E2A42" stroke="#F0CF7B" strokeWidth="2.5" />
              <rect x="19" y="11" width="2" height="7" fill="#FFF7EB" />
              <rect x="19" y="17" width="6" height="2" fill="#C7385B" />
              <rect x="10" y="29" width="20" height="7" fill="#7D5C22" />
            </svg>
          ) : current.speakerId === 'veyr' ? (
            <svg viewBox="0 0 40 40" className="w-11 h-11">
              <rect x="7" y="7" width="26" height="5" fill="#711E36" />
              <rect x="17" y="4" width="6" height="4" fill="#F7DC88" />
              <rect x="12" y="12" width="16" height="14" fill="#DECFC8" />
              <rect x="14" y="16" width="4" height="3" fill="#FF2E54" />
              <rect x="22" y="16" width="4" height="3" fill="#FF2E54" />
              <rect x="10" y="26" width="20" height="10" fill="#471021" />
            </svg>
          ) : current.speakerId === 'void' || current.speakerId === 'heart' ? (
            <svg viewBox="0 0 40 40" className="w-11 h-11">
              <rect x="8" y="4" width="4" height="11" fill={current.speakerId === 'heart' ? '#5BA39E' : '#8D6CE8'} />
              <rect x="28" y="4" width="4" height="11" fill={current.speakerId === 'heart' ? '#5BA39E' : '#8D6CE8'} />
              <rect x="12" y="11" width="16" height="15" fill="#171321" />
              <rect x="14" y="16" width="4" height="3" fill={current.speakerId === 'heart' ? '#FF6B8B' : '#D6C4FF'} />
              <rect x="22" y="16" width="4" height="3" fill={current.speakerId === 'heart' ? '#FF6B8B' : '#D6C4FF'} />
              <rect x="11" y="26" width="18" height="10" fill="#493477" />
            </svg>
          ) : current.speakerId === 'king' ? (
            <svg viewBox="0 0 40 40" className="w-11 h-11">
              <path d="M9 14L13 6L20 11L27 6L31 14H9Z" fill="#F0CF7B" />
              <rect x="12" y="14" width="16" height="13" fill="#B8B0C2" />
              <rect x="15" y="18" width="3" height="2" fill="#A3F0E7" />
              <rect x="22" y="18" width="3" height="2" fill="#A3F0E7" />
              <rect x="10" y="27" width="20" height="9" fill="#493477" />
            </svg>
          ) : (
            <svg viewBox="0 0 40 40" className="w-10 h-10">
              <circle cx="20" cy="20" r="10" fill="#171321" stroke="#8D6CE8" strokeWidth="1.5" />
              <path d="M20 12L23 20L20 28L17 20Z" fill="#C7385B" />
            </svg>
          )}
        </div>

        {/* Speaker & Text */}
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
            <span>{s.nextDialogue}</span>
            {lang === 'ar' ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </div>
        </div>
      </div>
    </div>
  );
};
