import React, { useEffect, useState } from 'react';
import { Check, Crown, ExternalLink, RefreshCw, ShieldCheck, Sparkles, X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { CurrencyCode, ProFeatureKey } from '../types/studio';
import { CURRENCIES } from '../utils/currency';

interface UpgradeModalProps {
  isOpen: boolean;
  triggeredFeature: ProFeatureKey | null;
  customTriggerLabel?: string | null;
  currency: CurrencyCode;
  trialDays: number;
  trialEligible?: boolean;
  isLoading: boolean;
  checkoutSession: { url: string; sessionId: string } | null;
  checkoutError: string | null;
  onClose: () => void;
  onStartCheckout: () => void;
  onVerifyCheckout: (sessionId: string) => Promise<boolean>;
  onOpenTerms: () => void;
  t: TranslationDict;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  triggeredFeature,
  customTriggerLabel,
  currency,
  trialDays,
  trialEligible = true,
  isLoading,
  checkoutSession,
  checkoutError,
  onClose,
  onStartCheckout,
  onVerifyCheckout,
  onOpenTerms,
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
    }, 2000);

    return () => window.clearInterval(timer);
  }, [isOpen, checkoutSession?.sessionId, onVerifyCheckout]);

  useEffect(() => {
    if (!isOpen) {
      setVerifyNotice(null);
      setVerifying(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currCfg = CURRENCIES[currency];
  const priceDisplay = currCfg.proPriceFormatted;
  const periodLabel = '/month';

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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto studio-scroll rounded-t-3xl sm:rounded-3xl bg-white border border-[#E8E2E0] shadow-2xl">
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C3B4D]">
                <Crown className="w-3.5 h-3.5 text-[#C5A267]" />
                <span>{t.upgradeModal.eyebrow}</span>
              </div>
              <h2
                id="upgrade-modal-title"
                className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#1E1818] leading-tight"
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

          {(triggeredFeature || customTriggerLabel) && (
            <div className="rounded-xl bg-[#8C3B4D]/8 border border-[#8C3B4D]/25 px-3.5 py-2.5 text-xs text-[#8C3B4D] font-medium">
              {triggeredFeature ? (
                <>
                  {t.tools[triggeredFeature].title} —{' '}
                  {triggeredFeature === 'tech_card'
                    ? t.upgradeModal.proOnlyExportHint
                    : t.upgradeModal.limitReachedNotice}
                </>
              ) : (
                customTriggerLabel
              )}
            </div>
          )}

          {/* Value Anchor vs Salon Cost */}
          <div className="rounded-xl border border-[#C5A267]/35 bg-[#FDFBF7] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#1E1818]">
            <Sparkles className="w-4 h-4 text-[#C5A267] shrink-0 mt-0.5" />
            <span className="font-medium leading-relaxed">{t.upgradeModal.valueAnchor}</span>
          </div>

          {/* Mini Free vs Pro Comparison */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#E8E2E0] bg-white p-3">
              <div className="text-[11px] font-semibold text-[#6B5E5B]">{t.upgradeModal.comparisonFreeLabel}</div>
              <div className="mt-0.5 font-medium text-[#1E1818]">
                2 looks · 2 sessions · watermarked preview
              </div>
            </div>
            <div className="rounded-xl border border-[#8C3B4D]/40 bg-[#8C3B4D]/5 p-3">
              <div className="text-[11px] font-semibold text-[#8C3B4D]">{t.upgradeModal.comparisonProLabel}</div>
              <div className="mt-0.5 font-semibold text-[#1E1818]">{t.upgradeModal.comparisonProValue}</div>
            </div>
          </div>

          {/* Pro Plan Box */}
          <div className="rounded-2xl border border-[#8C3B4D]/35 bg-[#FAF8F7] p-5">
            <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-[#E8E2E0]">
              <div>
                <span className="text-sm font-semibold text-[#1E1818]">{t.upgradeModal.planName}</span>
                {trialEligible && trialDays > 0 && (
                  <p className="text-[11px] font-semibold text-[#8C3B4D] mt-0.5">
                    5-day free trial · Cancel anytime
                  </p>
                )}
              </div>
              <div className="text-end">
                <div className="flex items-baseline gap-1 justify-end">
                  <span className="font-mono-num text-3xl font-semibold text-[#1E1818]">{priceDisplay}</span>
                  <span className="text-xs text-[#6B5E5B]">{periodLabel}</span>
                </div>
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
                <span>{verifying ? 'Activating your plan...' : t.upgradeModal.verifyNow}</span>
              </button>

              {verifyNotice && (
                <p className="text-xs text-[#8C3B4D] font-medium">{verifyNotice}</p>
              )}
            </div>
          ) : (
            <div className="pt-1 space-y-2.5">
              <p className="text-center text-xs text-[#4B413F] leading-relaxed px-1">
                {trialEligible && trialDays > 0
                  ? `Start 5 days free, then ${priceDisplay}/month. Renews automatically until cancelled. Cancel anytime in Account > Manage subscription.`
                  : `${priceDisplay}/month. Renews automatically until cancelled. Cancel anytime in Account > Manage subscription.`}
              </p>
              <button
                type="button"
                disabled={isLoading}
                onClick={onStartCheckout}
                className="w-full rounded-xl bg-gradient-to-b from-[#964255] to-[#7B3041] py-3.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(140,59,77,0.28)] hover:brightness-105 transition-all disabled:opacity-60 min-h-[50px]"
              >
                {isLoading
                  ? t.upgradeModal.preparingCheckout
                  : trialEligible && trialDays > 0
                    ? 'Start 5-day free trial'
                    : `${t.upgradeModal.checkoutCta} · ${priceDisplay}${periodLabel}`}
              </button>
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6B5E5B]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
                <span>{t.upgradeModal.paymentMethodsNote}</span>
              </div>
              <p className="text-center text-[11px] text-[#6B5E5B]">
                By subscribing you agree to the{' '}
                <a
                  href="/terms"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenTerms();
                  }}
                  className="underline hover:text-[#8C3B4D]"
                >
                  Terms
                </a>
                . Renews until cancelled.
              </p>
            </div>
          )}

          <p className="text-center text-[11px] text-[#6B5E5B]">Cancel anytime · {t.upgradeModal.cancelAnytime}</p>
        </div>
      </div>
    </div>
  );
};
