import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { CurrencyCode } from '../types/studio';
import { CURRENCIES } from '../utils/currency';

export type LegalSlug = 'privacy' | 'terms' | 'refunds' | 'cookies';

export const LEGAL_PATHS: Record<LegalSlug, string> = {
  privacy: '/privacy',
  terms: '/terms',
  refunds: '/refunds',
  cookies: '/cookies',
};

export function parseLegalSlugFromPath(pathname: string): LegalSlug | null {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  if (clean === '/privacy') return 'privacy';
  if (clean === '/terms') return 'terms';
  if (clean === '/refunds') return 'refunds';
  if (clean === '/cookies') return 'cookies';
  return null;
}

interface LegalPageProps {
  slug: LegalSlug;
  brandName: string;
  currency?: CurrencyCode;
  onNavigateLegal: (slug: LegalSlug) => void;
  onBackHome: () => void;
  onOpenCookieSettings?: () => void;
  onOpenAccount?: () => void;
}

const TABS: Array<{ slug: LegalSlug; label: string; href: string }> = [
  { slug: 'privacy', label: 'Privacy Policy', href: '/privacy' },
  { slug: 'terms', label: 'Terms of Service', href: '/terms' },
  { slug: 'refunds', label: 'Refund Policy', href: '/refunds' },
  { slug: 'cookies', label: 'Cookie Policy', href: '/cookies' },
];

export const LegalPage: React.FC<LegalPageProps> = ({
  slug,
  brandName,
  currency = 'USD',
  onNavigateLegal,
  onBackHome,
  onOpenCookieSettings,
  onOpenAccount,
}) => {
  const priceDisplay = (CURRENCIES[currency] || CURRENCIES.USD).proPriceFormatted;
  const trialDisclosure = `Start 5 days free, then ${priceDisplay}/month. Renews automatically until cancelled. Cancel anytime in Account > Manage subscription.`;
  const handleTabClick = (e: React.MouseEvent<HTMLAnchorElement>, target: LegalSlug) => {
    e.preventDefault();
    onNavigateLegal(target);
  };

  return (
    <main className="flex-1 max-w-[920px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-white px-4 py-2 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] hover:text-[#8C3B4D] transition-colors min-h-[40px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {brandName}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C3B4D]">
          <ShieldCheck className="w-4 h-4" />
          <span>Privacy-First Studio · Last updated November 2026</span>
        </div>
      </div>

      {/* Sub-navigation between legal documents */}
      <nav aria-label="Legal documents" className="flex flex-wrap items-center gap-2 border-b border-[#E5DDDB] pb-4">
        {TABS.map((tab) => {
          const active = tab.slug === slug;
          return (
            <a
              key={tab.slug}
              href={tab.href}
              onClick={(e) => handleTabClick(e, tab.slug)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors min-h-[38px] inline-flex items-center ${
                active
                  ? 'bg-[#8C3B4D] text-white'
                  : 'border border-[#E5DDDB] bg-white text-[#6B5E5B] hover:text-[#1E1818] hover:border-[#8C3B4D]/40'
              }`}
            >
              {tab.label}
            </a>
          );
        })}
      </nav>

      <article className="rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-10 space-y-6 text-sm leading-[1.72] text-[#4B413F]">
        {slug === 'privacy' && (
          <>
            <header className="space-y-2 border-b border-[#EFE8E6] pb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8C3B4D]">Legal</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1818]">Privacy Policy</h1>
              <p className="text-xs text-[#6B5E5B]">
                Applies to {brandName} web application, beauty studios, Beauty Vault, and Pro subscriptions.
              </p>
            </header>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">1. Local Photo Processing &amp; Zero Biometrics</h2>
              <p>
                {brandName} is built around a strict privacy-first workflow. Photos you load into the Nail, Jewelry, Hair, Lips, or Eyes &amp; Shades studios are processed locally inside your browser using HTML5 Canvas. We never require full-face photos, and we do not collect, extract, scan, or store biometric identifiers, facial geometry, or iris templates.
              </p>
              <p>
                Uploaded or cropped images remain only in your browser memory/local storage until you explicitly press <strong>Save</strong> while signed in, at which point only the cropped image data you chose to keep is synced to your private account.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">2. Data Stored in Supabase</h2>
              <p>
                When you create an account, we store your authentication credentials and user data in Supabase (PostgreSQL with Row Level Security so only your authenticated account can access your records):
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Profiles (`profiles`):</strong> email, display name, studio brand name, language/currency preferences, and Stripe subscription status.</li>
                <li><strong>Beauty ID (`beauty_profiles`):</strong> skin undertone preference, preferred metal, ring/wrist/nail measurements, and optional cropped studio photos you saved.</li>
                <li><strong>Lookbook (`lookbook_looks` &amp; `saved_designs`):</strong> shade formulas, finishes, hair/lip/eye/jewelry look combinations, and notes.</li>
                <li><strong>Sessions (`beauty_sessions` &amp; `nail_events`):</strong> appointment dates, titles, recurrence settings, and reminder preferences.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">3. Payments via Stripe</h2>
              <p>
                Pro subscriptions and billing management are processed by Stripe. {brandName} does not collect or store full credit card numbers or bank details on its servers. Stripe processes your payment information in accordance with Stripe’s own Privacy Policy.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">4. Analytics &amp; Advertising Trackers</h2>
              <p>
                Optional marketing and analytics scripts—including Meta Pixel, Google Analytics 4 (GA4), Google Tag Manager (GTM), TikTok Pixel, Pinterest Tag, and server-side Meta Conversions API—remain completely disabled by default and load only after you give explicit consent via the Cookie Settings banner.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">5. Your Rights &amp; Deleting Your Data</h2>
              <p>
                You can export or delete individual looks, sessions, and cropped photos at any time inside the app. You can also permanently delete your entire account and all associated Supabase rows immediately from the Account modal using the <strong>Delete my account and data</strong> action.
              </p>
              {onOpenAccount && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="inline-flex items-center rounded-xl border border-[#8C3B4D]/40 bg-[#FAF8F7] px-3.5 py-2 text-xs font-semibold text-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors"
                >
                  Open Account &amp; Data Controls
                </button>
              )}
            </section>
          </>
        )}

        {slug === 'terms' && (
          <>
            <header className="space-y-2 border-b border-[#EFE8E6] pb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8C3B4D]">Legal</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1818]">Terms of Service</h1>
              <p className="text-xs text-[#6B5E5B]">Terms governing use of {brandName} and Pro Atelier memberships.</p>
            </header>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">1. Service Overview</h2>
              <p>
                {brandName} provides client-side visual previews for nails, 18K jewelry, hair shades, lip finishes, contact lenses, sunglasses, scent discovery, reading recommendations, and routine planning. Visual previews are simulations for styling inspiration and salon communication; actual cosmetic, dye, or jewelry outcomes may vary under lighting and physical materials.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">2. Accounts &amp; Privacy Boundaries</h2>
              <p>
                You are responsible for keeping your account credentials secure. Because photos are processed locally in your browser until you save them to your account, you must only upload images you have the right to use.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">3. Subscriptions, 5-Day Trial, Auto-Renewal &amp; Cancellation</h2>
              <p className="font-medium text-[#1E1818]">
                {trialDisclosure}
              </p>
              <p>
                {brandName} Pro is offered as a recurring monthly subscription billed through Stripe. New eligible accounts receive a single 5-day free trial with a valid payment method required upfront; if not cancelled before the trial ends, billing continues automatically on a monthly cycle until cancelled.
              </p>
              <p>
                You can cancel or update your payment method at any time via <strong>Account &gt; Manage subscription</strong> (Stripe Billing Portal). Cancelling during your 5-day trial prevents the first charge and ends Pro access when the trial concludes; cancelling a paid period stops future renewals while keeping Pro access active until the end of your current paid billing period.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">4. Acceptable Use &amp; Termination</h2>
              <p>
                You agree not to bypass usage quotas, abuse API endpoints, reverse-engineer subscription checks, or interfere with service availability. You may delete your account and stored data permanently at any time inside the Account modal.
              </p>
            </section>
          </>
        )}

        {slug === 'refunds' && (
          <>
            <header className="space-y-2 border-b border-[#EFE8E6] pb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8C3B4D]">Legal</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1818]">Refund &amp; Cancellation Policy</h1>
              <p className="text-xs text-[#6B5E5B]">Clear rules for cancelling subscriptions and requesting billing refunds.</p>
            </header>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">1. 5-Day Free Trial &amp; Cancel Anytime via Billing Portal</h2>
              <p className="font-medium text-[#1E1818]">
                {trialDisclosure}
              </p>
              <p>
                All Pro subscriptions renew automatically on a monthly cycle after the 5-day free trial and may be cancelled at any time from <strong>Account &gt; Manage subscription</strong> via the Stripe Billing Portal. Cancelling before the 5-day trial ends avoids any charge, and cancelling after a paid renewal stops all future charges while keeping Pro access through the end of the billing cycle you have already paid for.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">2. Free Preview Before Subscribing</h2>
              <p>
                {brandName} includes free interactive studio access, free trial uses on Pro tools, and free storage for up to 2 Lookbook looks and 2 scheduled beauty sessions so you can evaluate the platform thoroughly before subscribing.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">3. Refund Eligibility</h2>
              <p>
                If you were charged in error, experienced a duplicate charge, or forgot to cancel a renewal and contact us within 14 days of the transaction without substantial Pro export usage, we will review and issue a refund back to your original Stripe payment method. Mandatory statutory consumer rights in the EU, UK, and other applicable jurisdictions remain unaffected.
              </p>
            </section>
          </>
        )}

        {slug === 'cookies' && (
          <>
            <header className="space-y-2 border-b border-[#EFE8E6] pb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8C3B4D]">Legal</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1E1818]">Cookie &amp; Tracker Policy</h1>
              <p className="text-xs text-[#6B5E5B]">How {brandName} uses essential storage and consent-gated analytics.</p>
            </header>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">1. Essential Browser Storage</h2>
              <p>
                We use strictly necessary browser storage (`localStorage` and authentication session tokens) to keep you signed in, remember your language and currency, store your consent preference, and keep temporary studio drafts locally on your device.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">2. Consent-Gated Analytics &amp; Advertising</h2>
              <p>
                Optional trackers—Google Analytics 4 (GA4 with Google Consent Mode v2 defaulting to denied), Google Tag Manager (GTM), Meta Pixel, Meta Conversions API, TikTok Pixel, and Pinterest Tag—never initialize unless you grant consent. Rejecting or withdrawing consent immediately prevents client scripts and server-side marketing events from firing.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-semibold text-[#1E1818]">3. Manage Preferences</h2>
              <p>
                You can update or withdraw your cookie and tracker choices at any time using the Cookie Settings control below or in the site footer.
              </p>
              {onOpenCookieSettings && (
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="inline-flex items-center rounded-xl border border-[#8C3B4D]/40 bg-[#FAF8F7] px-3.5 py-2 text-xs font-semibold text-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors"
                >
                  Open Cookie Settings
                </button>
              )}
            </section>
          </>
        )}
      </article>
    </main>
  );
};
