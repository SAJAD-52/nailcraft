import React, { useState } from 'react';
import { Check, Crown, X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { CurrencyCode, ProFeatureKey } from '../types/studio';
import { CURRENCIES } from '../utils/currency';

interface UpgradeModalProps {
  isOpen: boolean;
  triggeredFeature: ProFeatureKey | null;
  currency: CurrencyCode;
  isLoading: boolean;
  onClose: () => void;
  onStartCheckout: () => void;
  onActivateDemoPro: () => void;
  t: TranslationDict;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  triggeredFeature,
  currency,
  isLoading,
  onClose,
  onStartCheckout,
  onActivateDemoPro,
  t,
}) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const priceDisplay = CURRENCIES[currency].proPriceFormatted;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white border border-[#E8E2E0] shadow-2xl overflow-hidden">
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C3B4D]">
                <Crown className="w-3.5 h-3.5 text-[#C5A267]" />
                <span>{t.upgradeModal.eyebrow}</span>
              </div>
              <h2
                id="upgrade-modal-title"
                className="mt-1.5 font-display text-3xl font-semibold text-[#1E1818] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {t.upgradeModal.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.upgradeModal.close}
              className="p-2 rounded-xl text-[#6B5E5B] hover:bg-[#FAF8F7] min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {triggeredFeature && (
            <div className="rounded-xl bg-[#8C3B4D]/6 border border-[#8C3B4D]/20 px-3.5 py-2.5 text-xs text-[#8C3B4D] font-medium">
              {t.tools[triggeredFeature].title} — {t.upgradeModal.limitReachedNotice}
            </div>
          )}

          <p className="text-sm text-[#6B5E5B] leading-relaxed">{t.upgradeModal.subtitle}</p>

          {/* Single $6/mo Plan Box */}
          <div className="rounded-2xl border border-[#8C3B4D]/35 bg-[#FAF8F7] p-5">
            <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-[#E8E2E0]">
              <span className="text-sm font-semibold text-[#1E1818]">{t.upgradeModal.planName}</span>
              <div className="flex items-baseline gap-1">
                <span className="font-mono-num text-3xl font-semibold text-[#1E1818]">{priceDisplay}</span>
                <span className="text-xs text-[#6B5E5B]">{t.upgradeModal.perMonth}</span>
              </div>
            </div>

            <ul className="mt-4 space-y-2.5">
              {t.upgradeModal.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-[#1E1818] leading-relaxed">
                  <Check className="w-4 h-4 text-[#8C3B4D] shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {statusMessage && (
            <p className="text-xs text-[#8C3B4D] font-medium">{statusMessage}</p>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setStatusMessage(null);
                onStartCheckout();
              }}
              className="w-full rounded-xl bg-[#8C3B4D] py-3.5 text-sm font-semibold text-white hover:bg-[#732F3E] transition-colors disabled:opacity-60 min-h-[48px]"
            >
              {t.upgradeModal.checkoutCta} ({priceDisplay}{t.upgradeModal.perMonth})
            </button>

            <button
              type="button"
              onClick={onActivateDemoPro}
              className="w-full rounded-xl border border-[#E8E2E0] bg-white py-3 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D]/40 transition-colors min-h-[44px]"
            >
              {t.upgradeModal.demoActivateCta}
            </button>
          </div>

          <p className="text-center text-[11px] text-[#6B5E5B]">{t.upgradeModal.cancelAnytime}</p>
        </div>
      </div>
    </div>
  );
};
