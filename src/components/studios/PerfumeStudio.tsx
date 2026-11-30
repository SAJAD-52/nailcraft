import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  Download,
  Droplets,
  Lock,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  PERFUMES_CATALOG,
  PerfumeArchetype,
  PerfumeMoodChoice,
  PerfumeNoteChoice,
  PerfumeOccasionChoice,
  PerfumeQuizAnswers,
  PerfumeSeasonChoice,
  PerfumeTrailChoice,
  scorePerfumes,
} from '../../data/ritualCatalogs';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { RitualCopy } from '../../i18n/ritualTranslations';
import { exportBeautyTechCardPng } from '../../services/beautyVaultService';
import { track } from '../../services/track';
import { JewelryMetal, LipFinish } from '../../types/studio';

interface PerfumeStudioProps {
  brandName: string;
  isPro: boolean;
  dir: 'ltr' | 'rtl';
  beautyCopy: BeautyCopy;
  ritualCopy: RitualCopy;
  savedSignatureId: string | null;
  onSaveSignature: (perfumeId: string) => void;
  onApplyBeautyPairing: (pairing: {
    nailHex: string;
    nailBrandLabel: string;
    lipHex: string;
    lipName: string;
    lipFinish: LipFinish;
    metal: JewelryMetal;
  }) => void;
  onRequirePro: () => void;
}

const QUIZ_STEPS: Array<'mood' | 'occasion' | 'season' | 'trail' | 'note'> = [
  'mood',
  'occasion',
  'season',
  'trail',
  'note',
];

const FlaconIllustration: React.FC<{
  perfume: PerfumeArchetype;
  brandName: string;
  scentName: string;
}> = ({ perfume, brandName, scentName }) => {
  return (
    <svg
      viewBox="0 0 260 320"
      className="w-full max-w-[230px] h-auto drop-shadow-[0_18px_28px_rgba(30,24,24,0.12)]"
      aria-label={scentName}
    >
      <defs>
        <linearGradient id={`liq-${perfume.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={perfume.liquidHex} stopOpacity="0.88" />
          <stop offset="55%" stopColor={perfume.liquidHex} stopOpacity="0.72" />
          <stop offset="100%" stopColor={perfume.accentHex} stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="85%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`aura-${perfume.id}`} cx="50%" cy="56%" r="48%">
          <stop offset="0%" stopColor={perfume.liquidHex} stopOpacity="0.24" />
          <stop offset="100%" stopColor={perfume.liquidHex} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Aura Glow */}
      <circle cx="130" cy="180" r="115" fill={`url(#aura-${perfume.id})`} />

      {/* Ground shadow */}
      <ellipse cx="130" cy="290" rx="70" ry="10" fill="#1E1818" opacity="0.1" />

      {/* Atomizer Collar & Cap */}
      <rect x="114" y="74" width="32" height="18" rx="3" fill="#C5A267" />
      <rect x="116" y="76" width="8" height="14" fill="#FFF2D1" opacity="0.55" />
      {perfume.bottleShape === 'faceted' ? (
        <polygon points="103,32 157,32 150,74 110,74" fill={perfume.capHex} />
      ) : (
        <rect x="104" y="34" width="52" height="40" rx="8" fill={perfume.capHex} />
      )}
      <line x1="112" y1="42" x2="112" y2="66" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2.5" strokeLinecap="round" />

      {/* Outer Heavy Glass Vessel */}
      {perfume.bottleShape === 'arch' ? (
        <path
          d="M58,150 C58,106 88,92 130,92 C172,92 202,106 202,150 L202,272 C202,281 195,286 186,286 L74,286 C65,286 58,281 58,272 Z"
          fill="#FAF8F7"
          stroke="#DFD5D2"
          strokeWidth="2"
        />
      ) : perfume.bottleShape === 'faceted' ? (
        <polygon
          points="76,94 184,94 206,136 196,284 64,284 54,136"
          fill="#FAF8F7"
          stroke="#DFD5D2"
          strokeWidth="2"
        />
      ) : perfume.bottleShape === 'cushion' ? (
        <rect x="56" y="96" width="148" height="190" rx="42" fill="#FAF8F7" stroke="#DFD5D2" strokeWidth="2" />
      ) : (
        <rect x="64" y="94" width="132" height="192" rx="14" fill="#FAF8F7" stroke="#DFD5D2" strokeWidth="2" />
      )}

      {/* Inner Perfume Liquid */}
      {perfume.bottleShape === 'arch' ? (
        <path
          d="M68,154 C68,118 93,106 130,106 C167,106 192,118 192,154 L192,268 C192,273 188,276 182,276 L78,276 C72,276 68,273 68,268 Z"
          fill={`url(#liq-${perfume.id})`}
        />
      ) : perfume.bottleShape === 'faceted' ? (
        <polygon points="84,108 176,108 194,142 186,274 74,274 66,142" fill={`url(#liq-${perfume.id})`} />
      ) : perfume.bottleShape === 'cushion' ? (
        <rect x="66" y="108" width="128" height="168" rx="34" fill={`url(#liq-${perfume.id})`} />
      ) : (
        <rect x="74" y="106" width="112" height="170" rx="8" fill={`url(#liq-${perfume.id})`} />
      )}

      {/* Dip Tube */}
      <path d="M130,92 L130,270 Q130,275 137,276" stroke="#FFFFFF" strokeOpacity="0.48" strokeWidth="1.8" fill="none" />

      {/* Specular Glass Highlight */}
      <rect x="76" y="108" width="108" height="166" rx="10" fill="url(#glassShine)" opacity="0.65" />

      {/* Atelier Plaque Label */}
      <rect x="84" y="154" width="92" height="72" rx="4" fill="#FAF8F7" stroke="#C5A267" strokeWidth="1.2" />
      <rect x="88" y="158" width="84" height="64" rx="2" fill="none" stroke="#E5DDDB" strokeWidth="0.8" />
      <text
        x="130"
        y="175"
        textAnchor="middle"
        fill="#8C3B4D"
        fontSize="7"
        fontWeight="700"
        letterSpacing="1.6"
      >
        {brandName.slice(0, 16).toUpperCase()}
      </text>
      <line x1="106" y1="181" x2="154" y2="181" stroke="#DFD5D2" strokeWidth="0.8" />
      <text
        x="130"
        y="198"
        textAnchor="middle"
        fill="#1E1818"
        fontSize="8.8"
        fontFamily="Georgia, serif"
        fontWeight="600"
      >
        {scentName.slice(0, 20)}
      </text>
      <text x="130" y="213" textAnchor="middle" fill="#6B5E5B" fontSize="6.5" letterSpacing="1">
        EAU DE PARFUM
      </text>
    </svg>
  );
};

export const PerfumeStudio: React.FC<PerfumeStudioProps> = ({
  brandName,
  isPro,
  dir,
  beautyCopy,
  ritualCopy,
  savedSignatureId,
  onSaveSignature,
  onApplyBeautyPairing,
  onRequirePro,
}) => {
  const pc = ritualCopy.perfume;
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [viewMode, setViewMode] = useState<'quiz' | 'wardrobe'>('quiz');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [quizComplete, setQuizComplete] = useState<boolean>(false);
  const [answers, setAnswers] = useState<PerfumeQuizAnswers>({});
  const [selectedPerfumeId, setSelectedPerfumeId] = useState<string | null>(null);
  const [harmonyApplied, setHarmonyApplied] = useState<boolean>(false);

  const ranked = useMemo(() => scorePerfumes(answers), [answers]);
  const topMatch = ranked[0];
  const activeEntry = useMemo(() => {
    if (selectedPerfumeId) {
      const found = ranked.find((r) => r.item.id === selectedPerfumeId);
      if (found) return found;
    }
    return topMatch;
  }, [ranked, selectedPerfumeId, topMatch]);

  const activePerfume = activeEntry.item;
  const activeLocalized = pc.catalog[activePerfume.id] || pc.catalog.velvet_rose_oud;

  const handleSelectOption = (
    stepKey: 'mood' | 'occasion' | 'season' | 'trail' | 'note',
    optionKey: string
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [stepKey]: optionKey as
        | PerfumeMoodChoice
        | PerfumeOccasionChoice
        | PerfumeSeasonChoice
        | PerfumeTrailChoice
        | PerfumeNoteChoice,
    }));
    setSelectedPerfumeId(null);
    setHarmonyApplied(false);
    if (stepIdx < QUIZ_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      setQuizComplete(true);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setStepIdx(0);
    setQuizComplete(false);
    setSelectedPerfumeId(null);
    setHarmonyApplied(false);
  };

  const handleApplyPairing = () => {
    onApplyBeautyPairing(activePerfume.beautyPairing);
    setHarmonyApplied(true);
    window.setTimeout(() => setHarmonyApplied(false), 3200);
  };

  const handleExportScentCard = () => {
    track('ExportClicked', { feature: isPro ? 'perfume_card_hd' : 'perfume_card_preview' });
    exportBeautyTechCardPng({
      brandName,
      cardTitle: activeLocalized.name,
      subtitle: `${activeLocalized.familyLabel} · ${activeEntry.matchPct}% ${pc.matchScoreLabel}`,
      swatches: [
        { label: 'Parfum', hex: activePerfume.liquidHex },
        { label: beautyCopy.studioDomains.nails, hex: activePerfume.beautyPairing.nailHex },
        { label: beautyCopy.studioDomains.lips, hex: activePerfume.beautyPairing.lipHex },
      ],
      rows: [
        { label: pc.topLabel, value: activeLocalized.topNotes },
        { label: pc.heartLabel, value: activeLocalized.heartNotes },
        { label: pc.baseLabel, value: activeLocalized.baseNotes },
        { label: beautyCopy.studioDomains.nails, value: activePerfume.beautyPairing.nailBrandLabel },
        {
          label: beautyCopy.studioDomains.lips,
          value: `${activePerfume.beautyPairing.lipName} (${beautyCopy.lips.finishes[activePerfume.beautyPairing.lipFinish]})`,
        },
        { label: beautyCopy.studioDomains.jewelry, value: beautyCopy.jewelry.metals[activePerfume.beautyPairing.metal] },
      ],
      footerNote: activeLocalized.layeringTip,
      fileName: `scent-harmony-${activePerfume.id}.png`,
      watermarked: !isPro,
    });
    if (!isPro) {
      onRequirePro();
    }
  };

  const currentStepKey = QUIZ_STEPS[stepIdx];
  const currentQuestion = pc.questions[currentStepKey];
  const optionEntries = Object.entries(currentQuestion.options) as Array<
    [string, { label: string; hint: string }]
  >;

  return (
    <div className="space-y-6">
      {/* Top Studio Header & Mode Switch */}
      <div className="rounded-3xl border border-[#E5DDDB] bg-white p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8C3B4D]">
            <Droplets className="w-4 h-4 shrink-0" />
            <span>{beautyCopy.studioDomains.perfume}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl text-[#1E1818] [text-wrap:balance]">{pc.title}</h1>
          <p className="text-sm text-[#5C504E] max-w-2xl">{pc.subtitle}</p>
        </div>

        <div className="inline-flex items-center p-1 rounded-2xl border border-[#E5DDDB] bg-[#FAF8F7] self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('quiz')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
              viewMode === 'quiz' ? 'bg-[#8C3B4D] text-white' : 'text-[#5C504E] hover:text-[#1E1818]'
            }`}
          >
            {pc.quizTab}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('wardrobe')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
              viewMode === 'wardrobe' ? 'bg-[#8C3B4D] text-white' : 'text-[#5C504E] hover:text-[#1E1818]'
            }`}
          >
            {pc.wardrobeTab}
          </button>
        </div>
      </div>

      {viewMode === 'wardrobe' ? (
        /* Browse All 8 Luxury Archetypes */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ranked.map(({ item, matchPct }) => {
            const loc = pc.catalog[item.id] || pc.catalog.velvet_rose_oud;
            const isSig = savedSignatureId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-3xl border border-[#E5DDDB] bg-white p-5 flex flex-col justify-between gap-5 hover:border-[#8C3B4D] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#8C3B4D]">{loc.familyLabel}</span>
                    <span className="font-mono-num text-[#6B5E5B] tabular-nums">{matchPct}%</span>
                  </div>
                  <div className="py-2 flex justify-center bg-[#FAF8F7] rounded-2xl border border-[#EFE8E6]">
                    <div className="w-[120px]">
                      <FlaconIllustration perfume={item} brandName={brandName} scentName={loc.name} />
                    </div>
                  </div>
                  <h3 className="font-display text-xl text-[#1E1818]">{loc.name}</h3>
                  <p className="text-xs leading-relaxed text-[#5C504E]">{loc.tagline}</p>
                  <div className="pt-2 border-t border-[#EFE8E6] text-[11px] text-[#6B5E5B] space-y-1">
                    <div>
                      <strong className="text-[#1E1818]">{pc.heartLabel}:</strong> {loc.heartNotes}
                    </div>
                    <div>
                      <strong className="text-[#1E1818]">{pc.baseLabel}:</strong> {loc.baseNotes}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPerfumeId(item.id);
                      setQuizComplete(true);
                      setViewMode('quiz');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C3B4D] hover:underline whitespace-nowrap"
                  >
                    <span>{pc.skipToResults}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </button>
                  {isSig && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6F8C7B]">
                      <Check className="w-3.5 h-3.5" />
                      <span>{pc.savedSignatureTag}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : !quizComplete ? (
        /* Interactive 5-Step Olfactory Quiz */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Quiz Question Panel */}
          <div className="lg:col-span-7 rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Step Indicator & Progress Bar */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-num font-semibold text-[#8C3B4D]">
                    {pc.stepOf} {stepIdx + 1} / {QUIZ_STEPS.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {QUIZ_STEPS.map((sKey, idx) => (
                      <button
                        key={sKey}
                        type="button"
                        aria-label={`${pc.stepOf} ${idx + 1}`}
                        onClick={() => setStepIdx(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === stepIdx
                            ? 'w-7 bg-[#8C3B4D]'
                            : answers[sKey]
                              ? 'w-4 bg-[#C5A267]'
                              : 'w-3 bg-[#E5DDDB]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <h2 className="font-display text-2xl sm:text-[1.85rem] leading-[1.2] text-[#1E1818] [text-wrap:balance]">
                  {currentQuestion.prompt}
                </h2>
              </div>

              {/* Tactile Option Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {optionEntries.map(([key, opt]) => {
                  const chosen = answers[currentStepKey] === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectOption(currentStepKey, key)}
                      className={`text-start rounded-2xl border p-4 transition-all flex flex-col justify-between gap-1.5 min-h-[82px] ${
                        chosen
                          ? 'border-[#8C3B4D] bg-[#FAF3F5]'
                          : 'border-[#E5DDDB] bg-[#FAF8F7]/60 hover:bg-white hover:border-[#8C3B4D]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#1E1818]">{opt.label}</span>
                        {chosen && <Check className="w-4 h-4 text-[#8C3B4D] shrink-0" />}
                      </div>
                      <span className="text-xs text-[#6B5E5B] leading-relaxed">{opt.hint}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE8E6] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                disabled={stepIdx === 0}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C504E] hover:text-[#1E1818] disabled:opacity-40 whitespace-nowrap"
              >
                <span>{pc.prevStep}</span>
              </button>

              <button
                type="button"
                onClick={() => setQuizComplete(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-2 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D] whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{pc.skipToResults}</span>
              </button>
            </div>
          </div>

          {/* Live Leading Olfactory Match Preview */}
          <div className="lg:col-span-5 rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-8 flex flex-col items-center justify-between gap-5 text-center">
            <div className="w-full flex items-center justify-between text-xs">
              <span className="font-medium text-[#6B5E5B]">{pc.matchScoreLabel}</span>
              <span className="font-mono-num font-semibold text-[#8C3B4D] tabular-nums">
                {topMatch.matchPct}%
              </span>
            </div>

            <FlaconIllustration
              perfume={topMatch.item}
              brandName={brandName}
              scentName={(pc.catalog[topMatch.item.id] || pc.catalog.velvet_rose_oud).name}
            />

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#8C3B4D]">
                {(pc.catalog[topMatch.item.id] || pc.catalog.velvet_rose_oud).familyLabel}
              </div>
              <h3 className="font-display text-2xl text-[#1E1818]">
                {(pc.catalog[topMatch.item.id] || pc.catalog.velvet_rose_oud).name}
              </h3>
              <p className="text-xs leading-relaxed text-[#5C504E] max-w-sm">
                {(pc.catalog[topMatch.item.id] || pc.catalog.velvet_rose_oud).tagline}
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Complete Bespoke Olfactory Result + Cross-Studio Harmony */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Flacon Visual & Quick Actions */}
            <div className="lg:col-span-5 rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-8 flex flex-col items-center justify-between gap-6 text-center">
              <div className="w-full flex items-center justify-between text-xs border-b border-[#EFE8E6] pb-3">
                <span className="font-semibold text-[#8C3B4D]">{activeLocalized.familyLabel}</span>
                <span className="font-mono-num font-semibold text-[#1E1818] tabular-nums">
                  {activeEntry.matchPct}% · {pc.matchScoreLabel}
                </span>
              </div>

              <FlaconIllustration
                perfume={activePerfume}
                brandName={brandName}
                scentName={activeLocalized.name}
              />

              <div className="space-y-2">
                <h2 className="font-display text-3xl text-[#1E1818]">{activeLocalized.name}</h2>
                <p className="text-sm text-[#5C504E] leading-relaxed">{activeLocalized.tagline}</p>
              </div>

              <div className="w-full flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onSaveSignature(activePerfume.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap min-h-[42px] ${
                    savedSignatureId === activePerfume.id
                      ? 'bg-[#6F8C7B] text-white'
                      : 'bg-[#8C3B4D] text-white hover:bg-[#762E3E]'
                  }`}
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  <span>
                    {savedSignatureId === activePerfume.id ? pc.savedSignatureTag : pc.saveSignatureBtn}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleExportScentCard}
                  className="inline-flex items-center gap-2 rounded-full border border-[#DFD5D2] bg-white px-4 py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] whitespace-nowrap min-h-[42px]"
                >
                  {isPro ? <Download className="w-3.5 h-3.5 text-[#8C3B4D]" /> : <Lock className="w-3.5 h-3.5 text-[#8C3B4D]" />}
                  <span>{pc.exportCardBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5E5B] hover:text-[#1E1818] px-3 py-2 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{pc.resetQuiz}</span>
                </button>
              </div>
            </div>

            {/* Right Olfactory Pyramid + Meters + Cross-Studio Harmony */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Pyramid & Metrics */}
              <div className="rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between border-b border-[#EFE8E6] pb-3">
                  <h3 className="font-display text-xl text-[#1E1818]">{pc.pyramidTitle}</h3>
                  <span className="text-xs font-medium text-[#6B5E5B]">{pc.metricsTitle}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EFE8E6] rtl:sm:divide-x-reverse">
                  <div className="pt-2 sm:pt-0 sm:pe-3 space-y-1">
                    <div className="text-[11px] font-semibold text-[#8C3B4D] uppercase tracking-[0.04em]">
                      {pc.topLabel}
                    </div>
                    <p className="text-xs text-[#1E1818] leading-relaxed">{activeLocalized.topNotes}</p>
                  </div>
                  <div className="pt-3 sm:pt-0 sm:px-3 space-y-1">
                    <div className="text-[11px] font-semibold text-[#8C3B4D] uppercase tracking-[0.04em]">
                      {pc.heartLabel}
                    </div>
                    <p className="text-xs text-[#1E1818] leading-relaxed">{activeLocalized.heartNotes}</p>
                  </div>
                  <div className="pt-3 sm:pt-0 sm:ps-3 space-y-1">
                    <div className="text-[11px] font-semibold text-[#8C3B4D] uppercase tracking-[0.04em]">
                      {pc.baseLabel}
                    </div>
                    <p className="text-xs text-[#1E1818] leading-relaxed">{activeLocalized.baseNotes}</p>
                  </div>
                </div>

                {/* Sillage & Longevity Precision Bars */}
                <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#EFE8E6]">
                  {[
                    { label: pc.longevityLabel, value: activePerfume.longevity },
                    { label: pc.sillageLabel, value: activePerfume.sillage },
                    { label: pc.warmthLabel, value: activePerfume.warmth },
                  ].map((m) => (
                    <div key={m.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#5C504E]">{m.label}</span>
                        <span className="font-mono-num font-semibold text-[#1E1818] tabular-nums">
                          {m.value}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#EFE8E6] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${m.value}%`, backgroundColor: activePerfume.liquidHex }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Beauty Harmony Cross-Studio Pairing */}
              <div className="rounded-3xl border border-[#E5DDDB] bg-white p-6 sm:p-7 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-display text-xl text-[#1E1818]">{pc.harmonyTitle}</h3>
                    <p className="text-xs text-[#5C504E]">{pc.harmonySubtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyPairing}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1E1818] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8C3B4D] transition-colors whitespace-nowrap self-start min-h-[42px]"
                  >
                    {harmonyApplied ? <Check className="w-3.5 h-3.5 text-[#E3C58E]" /> : <Wand2 className="w-3.5 h-3.5 text-[#E3C58E]" />}
                    <span>{harmonyApplied ? pc.appliedHarmonyNotice : pc.applyHarmonyBtn}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-2xl border border-[#EFE8E6] bg-[#FAF8F7] p-3.5 flex items-center gap-3">
                    <span
                      className="w-6 h-6 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: activePerfume.beautyPairing.nailHex }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#6B5E5B]">{beautyCopy.studioDomains.nails}</div>
                      <div className="text-xs font-semibold text-[#1E1818] truncate">
                        {activePerfume.beautyPairing.nailBrandLabel}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#EFE8E6] bg-[#FAF8F7] p-3.5 flex items-center gap-3">
                    <span
                      className="w-6 h-6 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: activePerfume.beautyPairing.lipHex }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#6B5E5B]">{beautyCopy.studioDomains.lips}</div>
                      <div className="text-xs font-semibold text-[#1E1818] truncate">
                        {activePerfume.beautyPairing.lipName}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#EFE8E6] bg-[#FAF8F7] p-3.5 flex items-center gap-3">
                    <span
                      className="w-6 h-6 rounded-full border border-black/15 shrink-0"
                      style={{
                        backgroundColor:
                          activePerfume.beautyPairing.metal === 'gold_18k'
                            ? '#E4BD6B'
                            : activePerfume.beautyPairing.metal === 'rose_gold'
                              ? '#E0A696'
                              : '#DCE1E6',
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#6B5E5B]">{beautyCopy.studioDomains.jewelry}</div>
                      <div className="text-xs font-semibold text-[#1E1818] truncate">
                        {beautyCopy.jewelry.metals[activePerfume.beautyPairing.metal]}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EFE8E6] flex items-start gap-2.5 text-xs text-[#5C504E]">
                  <Sparkles className="w-4 h-4 text-[#8C3B4D] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#1E1818]">{pc.layeringTitle}:</strong> {activeLocalized.layeringTip}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Close Runner-Up Matches */}
          <div className="rounded-3xl border border-[#E5DDDB] bg-white p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#1E1818]">{pc.runnersUpTitle}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {ranked.slice(1, 4).map(({ item, matchPct }) => {
                const loc = pc.catalog[item.id] || pc.catalog.velvet_rose_oud;
                const isSelected = activePerfume.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedPerfumeId(item.id)}
                    className={`text-start rounded-2xl border p-4 transition-colors flex items-center gap-3.5 ${
                      isSelected
                        ? 'border-[#8C3B4D] bg-[#FAF3F5]'
                        : 'border-[#E5DDDB] bg-[#FAF8F7]/60 hover:border-[#8C3B4D] hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-9 h-9 rounded-xl border border-black/10 shrink-0"
                      style={{ backgroundColor: item.liquidHex }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base text-[#1E1818] truncate">{loc.name}</span>
                        <span className="font-mono-num text-[11px] font-semibold text-[#8C3B4D] tabular-nums">
                          {matchPct}%
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B5E5B] truncate">{loc.familyLabel}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
