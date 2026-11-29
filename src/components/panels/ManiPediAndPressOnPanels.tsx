import React, { useState } from 'react';
import { Check, Receipt, Ruler } from 'lucide-react';
import { BASIC_COLORS, mmToPressOnSize } from '../../data/catalog';
import { TranslationDict } from '../../i18n/translations';
import { getRuntimeFreeTrialLimit } from '../../services/usageTracker';
import { FingerId, FinishType, PressOnProfile, StudioState } from '../../types/studio';
import { triggerTactile } from '../../utils/haptics';

interface ManiPediPanelProps {
  state: StudioState;
  remainingUses: number;
  isPro: boolean;
  onChangeCanvasMode: (mode: 'hand' | 'foot' | 'split') => void;
  onSyncPedicureFromHand: () => void;
  onUpdatePedicure: (color: string, finish: FinishType) => void;
  onOpenTechCard?: () => void;
  t: TranslationDict;
}

export const ManiPediPanel: React.FC<ManiPediPanelProps> = ({
  state,
  remainingUses,
  isPro,
  onChangeCanvasMode,
  onSyncPedicureFromHand,
  onUpdatePedicure,
  onOpenTechCard,
  t,
}) => {
  const activeToe =
    state.selectedToe === 'all' ? state.toes.big : state.toes[state.selectedToe];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.mani_pedi.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/${getRuntimeFreeTrialLimit()} ${t.freeUsesLeft}`}
        </span>
      </div>

      <p className="text-xs text-[#6B5E5B] leading-relaxed">{t.maniPedi.harmonyNote}</p>

      {/* Canvas Mode */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2">{t.maniPedi.viewMode}</label>
        <div className="grid grid-cols-3 gap-2">
          {(['hand', 'foot', 'split'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                triggerTactile(6);
                onChangeCanvasMode(mode);
              }}
              className={`py-2.5 px-2 rounded-xl text-xs font-medium transition-colors min-h-[44px] ${
                state.activeCanvas === mode
                  ? 'bg-[#8C3B4D] text-white'
                  : 'bg-[#FAF8F7] text-[#1E1818] border border-[#E8E2E0]'
              }`}
            >
              {mode === 'hand' ? t.handCanvas : mode === 'foot' ? t.footCanvas : t.splitCanvas}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          triggerTactile(10);
          onSyncPedicureFromHand();
        }}
        className="w-full rounded-xl border border-[#8C3B4D] bg-[#8C3B4D]/5 py-2.5 text-xs font-semibold text-[#8C3B4D] hover:bg-[#8C3B4D] hover:text-white transition-colors min-h-[44px]"
      >
        {t.maniPedi.syncFromHand}
      </button>

      {/* Pedicure Shade Swatches */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2">{t.maniPedi.toeShade}</label>
        <div className="grid grid-cols-8 gap-2">
          {BASIC_COLORS.map((c) => {
            const active = activeToe.color.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                onClick={() => {
                  triggerTactile(6);
                  onUpdatePedicure(c.hex, activeToe.finish);
                }}
                className={`h-9 rounded-xl border transition-transform active:scale-95 ${
                  active ? 'border-[#8C3B4D] ring-2 ring-[#8C3B4D]/30' : 'border-[#E8E2E0]'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Toe Finish */}
      <div className="grid grid-cols-2 gap-2">
        {(['glossy', 'matte', 'chrome', 'glitter'] as FinishType[]).map((fin) => (
          <button
            key={fin}
            type="button"
            onClick={() => {
              triggerTactile(6);
              onUpdatePedicure(activeToe.color, fin);
            }}
            className={`py-2.5 px-3 rounded-xl text-xs font-medium transition-colors min-h-[42px] ${
              activeToe.finish === fin
                ? 'bg-[#1E1818] text-white'
                : 'bg-[#FAF8F7] text-[#6B5E5B] border border-[#E8E2E0]'
            }`}
          >
            {t.finishes[fin]}
          </button>
        ))}
      </div>

      {onOpenTechCard && (
        <button
          type="button"
          onClick={() => {
            triggerTactile(6);
            onOpenTechCard();
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E2E0] bg-[#FAF8F7] py-2.5 px-3 text-xs font-semibold text-[#8C3B4D] hover:border-[#8C3B4D]/50 transition-colors min-h-[42px]"
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>{t.techCard.generateCardForThis}</span>
        </button>
      )}
    </div>
  );
};

interface PressOnSizerPanelProps {
  profile: PressOnProfile;
  remainingUses: number;
  isPro: boolean;
  onSaveProfile: (profile: PressOnProfile) => boolean;
  t: TranslationDict;
}

export const PressOnSizerPanel: React.FC<PressOnSizerPanelProps> = ({
  profile,
  remainingUses,
  isPro,
  onSaveProfile,
  t,
}) => {
  const [draft, setDraft] = useState<PressOnProfile>(profile);
  const [activeHand, setActiveHand] = useState<'left' | 'right'>('left');
  const [savedFlag, setSavedFlag] = useState(false);

  const fingers: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
  const cardPixelWidth = Math.round(85.6 * draft.pixelsPerMm);

  const activeMap = activeHand === 'left' ? draft.leftMm : draft.rightMm;

  const updateMm = (fid: FingerId, val: number) => {
    setDraft((prev) => ({
      ...prev,
      [activeHand === 'left' ? 'leftMm' : 'rightMm']: {
        ...prev[activeHand === 'left' ? 'leftMm' : 'rightMm'],
        [fid]: val,
      },
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-[#6B5E5B]">
        <span>{t.tools.press_on_sizer.subtitle}</span>
        <span className="font-mono-num font-medium text-[#8C3B4D] whitespace-nowrap">
          {isPro ? t.unlimited : `${remainingUses}/${getRuntimeFreeTrialLimit()} ${t.freeUsesLeft}`}
        </span>
      </div>

      {/* Screen Calibration Card */}
      <div className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Ruler className="w-4 h-4 text-[#8C3B4D]" />
          <h4 className="text-xs font-semibold text-[#1E1818]">{t.pressOn.calibrateTitle}</h4>
        </div>
        <p className="text-[11px] leading-relaxed text-[#6B5E5B]">{t.pressOn.calibrateHint}</p>

        <div className="overflow-x-auto py-2">
          <div
            className="h-14 rounded-xl border-2 border-dashed border-[#8C3B4D] bg-white flex items-center justify-between px-3 transition-all"
            style={{ width: `${cardPixelWidth}px`, minWidth: '180px', maxWidth: '100%' }}
          >
            <span className="text-[10px] font-medium text-[#8C3B4D] truncate">{t.pressOn.cardWidthLabel}</span>
            <span className="font-mono-num text-[10px] text-[#6B5E5B]">{cardPixelWidth}px</span>
          </div>
        </div>

        <input
          type="range"
          min={2.6}
          max={5.4}
          step={0.04}
          value={draft.pixelsPerMm}
          onChange={(e) => setDraft((d) => ({ ...d, pixelsPerMm: Number(e.target.value) }))}
          className="studio-range w-full"
        />
      </div>

      {/* Left / Right Hand Toggle */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F7] border border-[#E8E2E0]">
        {(['left', 'right'] as const).map((side) => (
          <button
            key={side}
            type="button"
            onClick={() => setActiveHand(side)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors min-h-[38px] ${
              activeHand === side ? 'bg-white text-[#1E1818] shadow-xs' : 'text-[#6B5E5B]'
            }`}
          >
            {side === 'left' ? t.pressOn.leftHand : t.pressOn.rightHand}
          </button>
        ))}
      </div>

      {/* 5-Finger Measurements + Calibrated Ruler Preview */}
      <div className="space-y-2.5">
        {fingers.map((fid) => {
          const mm = activeMap[fid];
          const sizeNum = mmToPressOnSize(mm);
          return (
            <div
              key={fid}
              className="rounded-xl border border-[#E8E2E0] bg-white px-3 py-2.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-[#1E1818]">{t.fingers[fid]}</span>
                  <span className="font-mono-num text-[#6B5E5B]">
                    {mm.toFixed(1)} mm · <strong className="text-[#8C3B4D]">{t.pressOn.sizeLabel} #{sizeNum}</strong>
                  </span>
                </div>
                <input
                  type="range"
                  min={7.5}
                  max={19.0}
                  step={0.5}
                  value={mm}
                  onChange={(e) => updateMm(fid, Number(e.target.value))}
                  className="studio-range w-full"
                />
              </div>
              <div
                className="h-5 rounded-full bg-[#F1D4DA] border border-[#8C3B4D]/40 shrink-0"
                style={{ width: `${Math.round(mm * draft.pixelsPerMm * 0.45)}px` }}
              />
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          if (!onSaveProfile(draft)) return;
          triggerTactile(10);
          setSavedFlag(true);
          setTimeout(() => setSavedFlag(false), 2200);
        }}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#8C3B4D] py-3 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[44px]"
      >
        {savedFlag && <Check className="w-4 h-4" />}
        <span>{savedFlag ? t.pressOn.savedNotice : t.pressOn.saveProfile}</span>
      </button>
    </div>
  );
};
