import React, { useEffect, useState } from 'react';
import { Check, Crown, ExternalLink, RefreshCw, X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { CurrencyCode, ProFeatureKey } from '../types/studio';
import { CURRENCIES } from '../utils/currency';

interface UpgradeModalProps {
  isOpen: boolean;
  triggeredFeature: ProFeatureKey | null;
  currency: CurrencyCode;
  isLoading: boolean;
  checkoutSession: { url: string; sessionId: string } | null;
  checkoutError: string | null;
  onClose: () => void;
  onStartCheckout: () => void;
  onVerifyCheckout: (sessionId: string) => Promise<boolean>;
  onActivateDemoPro: () => void;
  t: TranslationDict;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  triggeredFeature,
  currency,
  isLoading,
  checkoutSession,
  checkoutError,
  onClose,
  onStartCheckout,
  onVerifyCheckout,
  onActivateDemoPro,
  t,
}) => {
  const [verifying, setVerifying] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !checkoutSession?.sessionId) return;

    const timer = window.setInterval(async () => {
      const ok = await onVerifyCheckout(checkoutSession.sessionId);
      if (ok) {
        window.clearInterval(timer);
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [isOpen, checkoutSession?.sessionId, onVerifyCheckout]);

  useEffect(() => {
    if (!isOpen) {
      setVerifyNotice(null);
      setVerifying(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const priceDisplay = CURRENCIES[currency].proPriceFormatted;

  const handleManualVerify = async () => {
    if (!checkoutSession?.sessionId) return;
    setVerifying(true);
    setVerifyNotice(null);
    const ok = await onVerifyCheckout(checkoutSession.sessionId);
    setVerifying(false);
    if (!ok) {
      setVerifyNotice(t.upgradeModal.paymentNotCompleted);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto studio-scroll rounded-t-3xl sm:rounded-3xl bg-white border border-[#E8E2E0] shadow-2xl">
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

          {checkoutError && (
            <div className="rounded-xl border border-[#8C3B4D]/30 bg-[#8C3B4D]/5 px-3.5 py-2.5 text-xs text-[#8C3B4D] font-medium">
              {checkoutError}
            </div>
          )}

          {checkoutSession ? (
            <div className="rounded-2xl border border-[#C5A267]/40 bg-[#FAF8F7] p-4 space-y-3">
              <p className="text-xs text-[#1E1818] leading-relaxed">{t.upgradeModal.waitingPayment}</p>

              <a
                href={checkoutSession.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#8C3B4D] py-3.5 px-4 text-sm font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[48px]"
              >
                <span>{t.upgradeModal.openStripeTab}</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                disabled={verifying}
                onClick={handleManualVerify}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E2E0] bg-white py-2.5 px-4 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D]/40 transition-colors min-h-[42px]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
                <span>{t.upgradeModal.verifyNow}</span>
              </button>

              {verifyNotice && (
                <p className="text-xs text-[#8C3B4D] font-medium">{verifyNotice}</p>
              )}
            </div>
          ) : (
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={isLoading}
                onClick={onStartCheckout}
                className="w-full rounded-xl bg-[#8C3B4D] py-3.5 text-sm font-semibold text-white hover:bg-[#732F3E] transition-colors disabled:opacity-60 min-h-[48px]"
              >
                {isLoading
                  ? t.upgradeModal.preparingCheckout
                  : `${t.upgradeModal.checkoutCta} (${priceDisplay}${t.upgradeModal.perMonth})`}
              </button>

              <button
                type="button"
                onClick={onActivateDemoPro}
                className="w-full rounded-xl border border-[#E8E2E0] bg-white py-3 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D]/40 transition-colors min-h-[44px]"
              >
                {t.upgradeModal.demoActivateCta}
              </button>
            </div>
          )}

          <p className="text-center text-[11px] text-[#6B5E5B]">{t.upgradeModal.cancelAnytime}</p>
        </div>
      </div>
    </div>
  );
};
