import React, { useState } from 'react';
import { Download, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { TranslationDict } from '../i18n/translations';

interface PWAInstallButtonProps {
  t: TranslationDict['pwa'];
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ t }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2E0] bg-white px-3.5 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D]/40 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
      >
        <Download className="w-3.5 h-3.5 text-[#8C3B4D]" />
        <span>{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E8E2E0] bg-white px-3.5 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D]/40 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Share className="w-3.5 h-3.5 text-[#8C3B4D]" />
          <span>{t.installIos}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl border border-[#E8E2E0]">
              <h3 className="font-display text-2xl font-semibold text-[#1E1818]">{t.iosTitle}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6B5E5B]">{t.iosSteps}</p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#8C3B4D] py-3 text-sm font-medium text-white hover:bg-[#732F3E] transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
