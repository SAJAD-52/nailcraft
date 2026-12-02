import React, { useState } from 'react';
import { CreditCard, Crown, ExternalLink, ShieldCheck, X } from 'lucide-react';
import { TranslationDict } from '../i18n/translations';
import { isAdminAccount } from '../services/adminService';
import { FeatureUsageMap, getFeatureLimit, PRO_FEATURE_KEYS, UsageTracker } from '../services/usageTracker';
import { UserSession } from '../types/studio';

interface AccountModalProps {
  isOpen: boolean;
  brandName: string;
  session: UserSession | null;
  isPro: boolean;
  usage: FeatureUsageMap;
  portalBusy?: boolean;
  portalUrl?: string | null;
  portalError?: string | null;
  onClose: () => void;
  onChangeBrandName: (name: string) => void;
  onRegister: (displayName: string, email: string, password: string) => Promise<{ error?: string }>;
  onSignIn: (email: string, password: string) => Promise<{ error?: string }>;
  onSignOut: () => Promise<void>;
  onDeleteAccount: () => Promise<{ ok: boolean; error?: string }>;
  onOpenUpgrade: () => void;
  onManageSubscription?: () => Promise<void>;
  onOpenAdmin?: () => void;
  t: TranslationDict;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  brandName,
  session,
  isPro,
  usage,
  portalBusy = false,
  portalUrl = null,
  portalError = null,
  onClose,
  onChangeBrandName,
  onRegister,
  onSignIn,
  onSignOut,
  onDeleteAccount,
  onOpenUpgrade,
  onManageSubscription,
  onOpenAdmin,
  t,
}) => {
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    if (authMode === 'register') {
      const res = await onRegister(displayName, email, password);
      setBusy(false);
      if (res.error) {
        setError(res.error);
      } else {
        setNotice(t.accountModal.authSuccess);
      }
      return;
    }

    const res = await onSignIn(email, password);
    setBusy(false);
    if (res.error) {
      setError(res.error);
    } else {
      setNotice(t.accountModal.authSuccess);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto studio-scroll rounded-t-3xl sm:rounded-3xl bg-white border border-[#E8E2E0] shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1E1818]">{t.accountModal.title}</h2>
            <p className="text-xs text-[#6B5E5B] mt-1">{t.accountModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B5E5B] hover:bg-[#FAF8F7] min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Customizable Studio Brand Name */}
        <div>
          <label className="block text-xs font-semibold text-[#1E1818] mb-1.5">{t.accountModal.brandNameLabel}</label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => onChangeBrandName(e.target.value)}
            maxLength={32}
            className="w-full rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] px-3.5 py-2.5 text-sm text-[#1E1818] min-h-[44px]"
          />
        </div>

        {/* Auth Form or Active Session */}
        <div className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-4 space-y-3">
          {session ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#1E1818] truncate">{session.displayName}</div>
                  <div className="text-xs text-[#6B5E5B] truncate">{session.email}</div>
                  <div className="mt-1 text-[11px] font-medium text-[#8C3B4D]">
                    {session.subscriptionStatus === 'trialing' ? (
                      session.cancelAtPeriodEnd ? (
                        <>
                          Trial cancelled · access ends{' '}
                          {session.trialEnd
                            ? new Date(session.trialEnd).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'at period end'}
                        </>
                      ) : (
                        <>
                          Free trial · ends{' '}
                          {session.trialEnd
                            ? new Date(session.trialEnd).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'in 5 days'}
                        </>
                      )
                    ) : isPro ? (
                      session.cancelAtPeriodEnd ? (
                        <>
                          Pro · cancels on{' '}
                          {session.currentPeriodEnd
                            ? new Date(session.currentPeriodEnd).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'period end'}
                        </>
                      ) : session.currentPeriodEnd ? (
                        <>
                          {t.proActive} · renews{' '}
                          {new Date(session.currentPeriodEnd).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </>
                      ) : (
                        t.proActive
                      )
                    ) : (
                      t.freePlan
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="rounded-xl border border-[#E8E2E0] bg-white px-3.5 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] min-h-[40px] shrink-0"
                >
                  {t.accountModal.signOutBtn}
                </button>
              </div>

              {onManageSubscription &&
                (isPro ||
                  session.subscriptionStatus === 'trialing' ||
                  session.subscriptionStatus === 'active' ||
                  session.trialUsed) && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={portalBusy}
                      onClick={() => void onManageSubscription()}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#8C3B4D]/35 bg-white py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] hover:text-[#8C3B4D] transition-colors disabled:opacity-60 min-h-[42px]"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-[#8C3B4D]" />
                      <span>{portalBusy ? 'Opening billing portal...' : 'Manage subscription'}</span>
                    </button>
                    {portalUrl && (
                      <a
                        href={portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#8C3B4D] py-2.5 px-4 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[40px]"
                      >
                        <span>Continue to Stripe Billing Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {portalError && <p className="text-xs text-[#8C3B4D] font-medium">{portalError}</p>}
                  </div>
                )}

              {!isPro && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenUpgrade();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#8C3B4D] py-2.5 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[42px]"
                >
                  <Crown className="w-3.5 h-3.5 text-[#E3C58E]" />
                  <span>{t.accountModal.upgradeNowBtn}</span>
                </button>
              )}

              {onOpenAdmin && isAdminAccount(session.email) && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E1818] py-2.5 text-xs font-semibold text-[#E3C58E] hover:bg-[#2F2626] transition-colors min-h-[42px]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </button>
              )}

              <div className="pt-2 border-t border-[#E8E2E0]">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(true);
                      setDeleteError(null);
                    }}
                    className="text-xs font-medium text-[#8C3B4D] hover:underline"
                  >
                    Delete my account and data
                  </button>
                ) : (
                  <div className="rounded-xl border border-[#8C3B4D]/35 bg-white p-3 space-y-2.5">
                    <p className="text-xs text-[#1E1818] leading-relaxed">
                      This permanently deletes your account, saved looks, Beauty ID, and scheduled sessions. This cannot be undone.
                    </p>
                    {deleteError && <p className="text-xs text-[#8C3B4D] font-medium">{deleteError}</p>}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deleteBusy}
                        onClick={async () => {
                          setDeleteBusy(true);
                          setDeleteError(null);
                          const res = await onDeleteAccount();
                          setDeleteBusy(false);
                          if (!res.ok) {
                            setDeleteError(res.error || 'Unable to delete account.');
                          } else {
                            setConfirmDelete(false);
                          }
                        }}
                        className="rounded-lg bg-[#8C3B4D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#732F3E] disabled:opacity-60 min-h-[34px]"
                      >
                        {deleteBusy ? 'Deleting...' : 'Confirm permanent deletion'}
                      </button>
                      <button
                        type="button"
                        disabled={deleteBusy}
                        onClick={() => {
                          setConfirmDelete(false);
                          setDeleteError(null);
                        }}
                        className="rounded-lg border border-[#E8E2E0] bg-[#FAF8F7] px-3 py-1.5 text-xs font-medium text-[#1E1818] min-h-[34px]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E8E2E0]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setError(null);
                    setNotice(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors min-h-[36px] ${
                    authMode === 'register' ? 'bg-[#8C3B4D] text-white' : 'text-[#6B5E5B]'
                  }`}
                >
                  {t.accountModal.registerTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setError(null);
                    setNotice(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors min-h-[36px] ${
                    authMode === 'login' ? 'bg-[#8C3B4D] text-white' : 'text-[#6B5E5B]'
                  }`}
                >
                  {t.accountModal.signInTab}
                </button>
              </div>

              <form onSubmit={handleAuth} className="space-y-2.5">
                {authMode === 'register' && (
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t.accountModal.displayNamePlaceholder}
                    className="w-full rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs text-[#1E1818] min-h-[42px]"
                  />
                )}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.accountModal.signInEmail}
                  className="w-full rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs text-[#1E1818] min-h-[42px]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.accountModal.signInPassword}
                  className="w-full rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs text-[#1E1818] min-h-[42px]"
                />
                {error && <p className="text-xs text-[#8C3B4D] font-medium">{error}</p>}
                {notice && <p className="text-xs text-emerald-700 font-medium">{notice}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-xl bg-[#1E1818] py-2.5 text-xs font-semibold text-white hover:bg-[#332A2A] transition-colors disabled:opacity-60 min-h-[42px]"
                >
                  {authMode === 'register' ? t.accountModal.registerBtn : t.accountModal.signInBtn}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Pro Feature Allowance */}
        <div className="space-y-3 pt-2 border-t border-[#E8E2E0]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#1E1818]">{t.accountModal.trialStatusTitle}</h3>
            {!isPro && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUpgrade();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C3B4D] hover:underline"
              >
                <Crown className="w-3 h-3" />
                <span>{t.accountModal.upgradeNowBtn}</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-[#E8E2E0] border border-[#E8E2E0] rounded-xl">
            {PRO_FEATURE_KEYS.map((key) => {
              const limit = getFeatureLimit(key);
              const left = UsageTracker.getRemainingUses(usage, key, isPro);
              return (
                <div key={key} className="flex items-center justify-between px-3 py-2 text-xs">
                  <span className="text-[#1E1818] truncate">{t.tools[key].title}</span>
                  <span className="font-mono-num text-[#6B5E5B] shrink-0">
                    {isPro ? t.unlimited : limit === 0 ? t.proBadge : `${left}/${limit}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
