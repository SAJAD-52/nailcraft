import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { ConsentPreferences } from '../services/consentService';

interface ConsentBannerProps {
  visible: boolean;
  manageOpen: boolean;
  currentPrefs: ConsentPreferences | null;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onSavePreferences: (prefs: { analytics: boolean; marketing: boolean }) => void;
  onOpenManage: () => void;
  onCloseManage: () => void;
  onOpenCookiesPolicy: () => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({
  visible,
  manageOpen,
  currentPrefs,
  onAcceptAll,
  onRejectAll,
  onSavePreferences,
  onOpenManage,
  onCloseManage,
  onOpenCookiesPolicy,
}) => {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(Boolean(currentPrefs?.analytics));
  const [marketingEnabled, setMarketingEnabled] = useState(
    Boolean(currentPrefs?.marketing && !currentPrefs?.doNotSell)
  );

  useEffect(() => {
    if (manageOpen) {
      setAnalyticsEnabled(Boolean(currentPrefs?.analytics));
      setMarketingEnabled(Boolean(currentPrefs?.marketing && !currentPrefs?.doNotSell));
    }
  }, [manageOpen, currentPrefs]);

  if (!visible && !manageOpen) return null;

  return (
    <>
      {visible && !manageOpen && (
        <div
          role="region"
          aria-label="Cookie and privacy consent"
          className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:bottom-5 sm:right-6 sm:max-w-md z-50 rounded-2xl border border-[#DFD5D2] bg-white/95 backdrop-blur-xl shadow-2xl p-4 sm:p-5 pb-safe space-y-3.5 sm:space-y-4"
        >
          <div className="flex items-start gap-3">
            <Cookie className="w-5 h-5 text-[#8C3B4D] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#1E1818]">Privacy &amp; Cookie Preferences</h2>
              <p className="text-xs leading-relaxed text-[#5C504E]">
                We use essential storage to keep the app working. Analytics and marketing trackers (GA4, Meta, TikTok, Pinterest) only load if you consent.{' '}
                <a
                  href="/cookies"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenCookiesPolicy();
                  }}
                  className="underline text-[#8C3B4D]"
                >
                  Cookie Policy
                </a>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAcceptAll}
              className="flex-1 min-w-[96px] rounded-xl bg-[#8C3B4D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[38px] text-center"
            >
              Accept all
            </button>
            <button
              type="button"
              onClick={onRejectAll}
              className="flex-1 min-w-[96px] rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-3 py-2 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] transition-colors min-h-[38px] text-center"
            >
              Reject all
            </button>
            <button
              type="button"
              onClick={onOpenManage}
              className="rounded-xl border border-[#DFD5D2] bg-white px-3 py-2 text-xs font-medium text-[#6B5E5B] hover:text-[#1E1818] min-h-[38px] text-center"
            >
              Manage
            </button>
          </div>
        </div>
      )}

      {manageOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cookie settings"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white border border-[#E8E2E0] shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C3B4D]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Privacy Controls</span>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#1E1818]">Cookie Settings</h2>
              </div>
              <button
                type="button"
                onClick={onCloseManage}
                aria-label="Close cookie settings"
                className="p-2 rounded-xl text-[#6B5E5B] hover:bg-[#FAF8F7] min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-3.5 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#1E1818]">Strictly Necessary</div>
                  <p className="text-[11px] text-[#6B5E5B] mt-0.5">
                    Authentication, language, currency, and saved consent choice. Always active.
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#8C3B4D] shrink-0">Active</span>
              </div>

              <label className="rounded-2xl border border-[#E8E2E0] bg-white p-3.5 flex items-start justify-between gap-3 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-[#1E1818]">Analytics (GA4 &amp; GTM)</div>
                  <p className="text-[11px] text-[#6B5E5B] mt-0.5">
                    Helps understand studio usage and fix bugs. Uses Google Consent Mode v2.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#8C3B4D] shrink-0"
                />
              </label>

              <label className="rounded-2xl border border-[#E8E2E0] bg-white p-3.5 flex items-start justify-between gap-3 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-[#1E1818]">Marketing (Meta, TikTok, Pinterest)</div>
                  <p className="text-[11px] text-[#6B5E5B] mt-0.5">
                    Measures campaign attribution and checkout conversions (including Meta CAPI).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={marketingEnabled}
                  onChange={(e) => setMarketingEnabled(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#8C3B4D] shrink-0"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onRejectAll}
                className="rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-3.5 py-2.5 text-xs font-semibold text-[#1E1818] min-h-[42px]"
              >
                Reject all
              </button>
              <button
                type="button"
                onClick={() => onSavePreferences({ analytics: analyticsEnabled, marketing: marketingEnabled })}
                className="flex-1 rounded-xl bg-[#1E1818] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#332A2A] min-h-[42px]"
              >
                Save preferences
              </button>
              <button
                type="button"
                onClick={onAcceptAll}
                className="rounded-xl bg-[#8C3B4D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#732F3E] min-h-[42px]"
              >
                Accept all
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
