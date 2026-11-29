import React, { useState } from 'react';
import { Download, Share2, Smartphone, X } from 'lucide-react';
import { Language } from '../game/types';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: Language;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label = lang === 'ar' ? 'تثبيت على الشاشة الرئيسية' : 'Install to Home Screen';
  const shortLabel = lang === 'ar' ? 'تثبيت اللعبة' : 'Install App';

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
      className={
          compact
            ? 'h-10 flex items-center gap-1.5 px-2.5 rounded border border-[#5BA39E]/70 bg-[#171321]/90 hover:bg-[#241D35] text-[#A3F0E7] text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap'
            : 'flex items-center justify-center gap-2 px-4 py-2 rounded border border-[#5BA39E]/70 bg-[#171321]/90 hover:bg-[#241D35] text-[#A3F0E7] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap'
        }
      >
        {isInstallable ? <Download className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
        <span>{compact ? shortLabel : label}</span>
      </button>

      {showGuide && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080D]/85 p-3"
          onClick={() => setShowGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] bg-[#171321] border border-[#5BA39E]/70 rounded p-4 space-y-3 shadow-[0_18px_50px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center justify-between border-b border-[#493477]/50 pb-2.5">
              <div className="flex items-center gap-2 text-[#A3F0E7] font-bold text-sm">
                <Smartphone className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تثبيت اللعبة على الهاتف' : 'Install on Mobile'}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 flex items-center justify-center rounded border border-[#493477]/60 text-[#A7A2B5] hover:text-[#EAE6F3] cursor-pointer"
                aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2 text-xs text-[#EAE6F3] leading-relaxed">
                <p className="text-[#A7A2B5]">
                  {lang === 'ar'
                    ? 'على أجهزة iPhone و iPad عبر متصفح Safari:'
                    : 'On iPhone / iPad using Safari:'}
                </p>
                <ol className="space-y-1.5 list-decimal list-inside text-[#EAE6F3]">
                  <li>
                    {lang === 'ar'
                      ? 'افتح رابط اللعبة مباشرة في متصفح Safari (خارج الإطار المدمج).'
                      : 'Open the game URL directly in Safari.'}
                  </li>
                  <li className="flex items-center gap-1.5 flex-wrap">
                    <span>
                      {lang === 'ar' ? 'اضغط على زر المشاركة' : 'Tap the Share button'}
                    </span>
                    <Share2 className="w-3.5 h-3.5 text-[#A3F0E7] inline" />
                    <span>{lang === 'ar' ? 'أسفل الشاشة.' : 'at the bottom.'}</span>
                  </li>
                  <li>
                    {lang === 'ar'
                      ? 'اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).'
                      : 'Tap "Add to Home Screen".'}
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-[#EAE6F3] leading-relaxed">
                <p className="text-[#A7A2B5]">
                  {lang === 'ar'
                    ? 'لتثبيت اللعبة كتطبيق كامل يعمل حتى بدون إنترنت:'
                    : 'To install the game as a standalone offline-ready app:'}
                </p>
                <ol className="space-y-1.5 list-decimal list-inside">
                  <li>
                    {lang === 'ar'
                      ? 'افتح رابط اللعبة في متصفح Chrome على هاتفك.'
                      : 'Open the game URL directly in Chrome on your phone.'}
                  </li>
                  <li>
                    {lang === 'ar'
                      ? 'اضغط على قائمة المتصفح (⋮) ثم اختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».'
                      : 'Open the browser menu (⋮) and choose "Install app" or "Add to Home screen".'}
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2 rounded bg-[#711E36] hover:bg-[#8C2644] text-[#EAE6F3] text-xs font-bold cursor-pointer"
            >
              {lang === 'ar' ? 'فهمت' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="absolute bottom-3 inset-x-3 z-50 flex items-center gap-2 rounded bg-[#171321]/95 border border-[#F0CF7B]/70 px-3 py-1.5 text-[11px] font-semibold text-[#F0CF7B] shadow-lg">
      <span className="h-2 w-2 rounded-full bg-[#F0CF7B] animate-pulse shrink-0" />
      <span className="truncate">
        {lang === 'ar' ? 'وضع عدم الاتصال — يتم استخدام الملفات المحفوظة' : 'Offline Mode — Cached Assets Active'}
      </span>
    </div>
  );
};
