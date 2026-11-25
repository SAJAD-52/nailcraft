import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, Pause, Play, Receipt, RotateCcw, SkipForward } from 'lucide-react';
import { BASIC_COLORS, CARE_TIMER_PHASES, SKIN_TONES } from '../../data/catalog';
import { TranslationDict } from '../../i18n/translations';
import { NailDesign, NailLength, NailShape, StudioState } from '../../types/studio';
import { triggerTactile } from '../../utils/haptics';

interface BasicStudioPanelProps {
  state: StudioState;
  activeDesign: NailDesign;
  onChangeSkin: (skinToneId: string) => void;
  onChangeShape: (shape: NailShape) => void;
  onChangeLength: (length: NailLength) => void;
  onApplyColor: (color: string, label?: string) => void;
  onResetCanvas: () => void;
  onOpenCustomPhotoModal?: (kind: 'hand' | 'foot') => void;
  onOpenTechCard?: () => void;
  t: TranslationDict;
}

export const BasicStudioPanel: React.FC<BasicStudioPanelProps> = ({
  state,
  activeDesign,
  onChangeSkin,
  onChangeShape,
  onChangeLength,
  onApplyColor,
  onResetCanvas,
  onOpenCustomPhotoModal,
  onOpenTechCard,
  t,
}) => {
  const shapes: NailShape[] = ['almond', 'coffin', 'square', 'oval', 'stiletto', 'squoval'];
  const lengths: NailLength[] = ['short', 'medium', 'long', 'xl'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs leading-relaxed text-[#6B5E5B]">{t.basic.selectionHint}</p>
        <button
          type="button"
          onClick={() => {
            triggerTactile(10);
            onResetCanvas();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C3B4D] hover:underline whitespace-nowrap shrink-0 min-h-[36px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.basic.resetHand}</span>
        </button>
      </div>

      {onOpenCustomPhotoModal && (
        <button
          type="button"
          onClick={() => {
            triggerTactile(6);
            onOpenCustomPhotoModal(state.activeCanvas === 'foot' ? 'foot' : 'hand');
          }}
          className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] px-3.5 py-3 text-start hover:border-[#8C3B4D]/45 transition-colors min-h-[48px]"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#8C3B4D]/10 text-[#8C3B4D] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#1E1818] truncate">
                {t.customPhoto.uploadOrEdit}
              </div>
              <div className="text-[11px] text-[#6B5E5B] truncate">
                {t.customPhoto.myPhoto} · {t.customPhoto.studioModel}
              </div>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#8C3B4D] whitespace-nowrap shrink-0">
            {t.customPhoto.uploadBtn}
          </span>
        </button>
      )}

      {/* Skin Tone */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2.5">{t.basic.skinTone}</label>
        <div className="grid grid-cols-6 gap-2">
          {SKIN_TONES.map((tone) => {
            const active = state.skinToneId === tone.id;
            return (
              <button
                key={tone.id}
                type="button"
                aria-label={tone.id}
                onClick={() => {
                  triggerTactile(6);
                  onChangeSkin(tone.id);
                }}
                className={`relative h-11 rounded-xl border transition-transform active:scale-95 flex items-center justify-center ${
                  active ? 'border-[#8C3B4D] ring-2 ring-[#8C3B4D]/25' : 'border-[#E8E2E0]'
                }`}
                style={{ backgroundColor: tone.base }}
              >
                {active && <Check className="w-4 h-4 text-[#1E1818] drop-shadow-xs" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nail Shape */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2.5">{t.basic.nailShape}</label>
        <div className="grid grid-cols-3 gap-2">
          {shapes.map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => {
                triggerTactile(6);
                onChangeShape(shape);
              }}
              className={`px-3 py-2.5 rounded-xl text-xs font-medium transition-colors min-h-[44px] whitespace-nowrap truncate ${
                state.shape === shape
                  ? 'bg-[#8C3B4D] text-white'
                  : 'bg-[#FAF8F7] text-[#1E1818] border border-[#E8E2E0] hover:border-[#8C3B4D]/40'
              }`}
            >
              {t.shapes[shape]}
            </button>
          ))}
        </div>
      </div>

      {/* Nail Length */}
      <div>
        <label className="block text-xs font-semibold text-[#1E1818] mb-2.5">{t.basic.nailLength}</label>
        <div className="grid grid-cols-4 gap-2">
          {lengths.map((len) => (
            <button
              key={len}
              type="button"
              onClick={() => {
                triggerTactile(6);
                onChangeLength(len);
              }}
              className={`px-2 py-2.5 rounded-xl text-xs font-medium transition-colors min-h-[44px] whitespace-nowrap truncate ${
                state.length === len
                  ? 'bg-[#1E1818] text-white'
                  : 'bg-[#FAF8F7] text-[#6B5E5B] border border-[#E8E2E0] hover:text-[#1E1818]'
              }`}
            >
              {t.lengths[len]}
            </button>
          ))}
        </div>
      </div>

      {/* Solid Colors + Custom Hex */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <label className="text-xs font-semibold text-[#1E1818]">{t.basic.solidColor}</label>
          <label className="inline-flex items-center gap-2 text-xs text-[#6B5E5B] cursor-pointer">
            <span>{t.basic.customHex}</span>
            <input
              type="color"
              value={activeDesign.color}
              onChange={(e) => onApplyColor(e.target.value, 'Custom Shade')}
              className="w-7 h-7 rounded-lg border border-[#E8E2E0] cursor-pointer bg-transparent p-0"
            />
          </label>
        </div>

        <div className="grid grid-cols-8 gap-2">
          {BASIC_COLORS.map((c) => {
            const isActive = activeDesign.color.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                aria-label={c.name}
                onClick={() => {
                  triggerTactile(6);
                  onApplyColor(c.hex, c.name);
                }}
                className={`h-10 rounded-xl border transition-transform active:scale-95 flex items-center justify-center ${
                  isActive ? 'border-[#8C3B4D] ring-2 ring-[#8C3B4D]/30' : 'border-[#E8E2E0]'
                }`}
                style={{ backgroundColor: c.hex }}
              >
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-white shadow-xs border border-black/20" />
                )}
              </button>
            );
          })}
        </div>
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

interface CareTimerPanelProps {
  t: TranslationDict;
}

function playSoftChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  } catch {
    // Ignore audio context restriction
  }
}

export const CareTimerPanel: React.FC<CareTimerPanelProps> = ({ t }) => {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(CARE_TIMER_PHASES[0].durationSec);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const currentPhase = CARE_TIMER_PHASES[phaseIdx];
  const phaseKey = currentPhase.id as keyof TranslationDict['timer']['phases'];
  const progress = 1 - secondsLeft / currentPhase.durationSec;

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          playSoftChime();
          triggerTactile(30);
          if (phaseIdx < CARE_TIMER_PHASES.length - 1) {
            const next = phaseIdx + 1;
            setPhaseIdx(next);
            return CARE_TIMER_PHASES[next].durationSec;
          } else {
            setIsRunning(false);
            setCompleted(true);
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isRunning, phaseIdx]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const selectPhase = (idx: number) => {
    triggerTactile(6);
    setIsRunning(false);
    setCompleted(false);
    setPhaseIdx(idx);
    setSecondsLeft(CARE_TIMER_PHASES[idx].durationSec);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display text-xl font-semibold text-[#1E1818]">{t.timer.title}</h3>
        <p className="mt-1 text-xs text-[#6B5E5B] leading-relaxed">{t.timer.subtitle}</p>
      </div>

      {/* Countdown Display */}
      <div className="rounded-2xl border border-[#E8E2E0] bg-[#FAF8F7] p-5 text-center">
        <p className="text-xs font-semibold text-[#8C3B4D]">{t.timer.phases[phaseKey].name}</p>
        <div className="my-3 font-mono-num text-4xl font-semibold tracking-tight text-[#1E1818]">
          {mins}:{secs}
        </div>
        <p className="text-xs text-[#6B5E5B] leading-relaxed min-h-[34px]">
          {completed ? t.timer.complete : t.timer.phases[phaseKey].tip}
        </p>

        {/* Progress Bar */}
        <div className="mt-4 h-1.5 w-full rounded-full bg-[#E8E2E0] overflow-hidden">
          <div
            className="h-full bg-[#8C3B4D] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
          />
        </div>

        {/* Controls */}
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerTactile(8);
              if (completed) {
                selectPhase(0);
              }
              setIsRunning((r) => !r);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#8C3B4D] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#732F3E] transition-colors min-h-[44px]"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? t.timer.pause : t.timer.start}</span>
          </button>

          <button
            type="button"
            onClick={() => selectPhase(phaseIdx)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-4 py-2.5 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D]/40 transition-colors min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.timer.reset}</span>
          </button>

          {phaseIdx < CARE_TIMER_PHASES.length - 1 && (
            <button
              type="button"
              onClick={() => selectPhase(phaseIdx + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#6B5E5B] hover:text-[#1E1818] transition-colors min-h-[44px]"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{t.timer.nextPhase}</span>
            </button>
          )}
        </div>
      </div>

      {/* Step List */}
      <div className="divide-y divide-[#E8E2E0] border-t border-b border-[#E8E2E0]">
        {CARE_TIMER_PHASES.map((phase, idx) => {
          const pKey = phase.id as keyof TranslationDict['timer']['phases'];
          const isCurrent = idx === phaseIdx;
          return (
            <button
              key={phase.id}
              type="button"
              onClick={() => selectPhase(idx)}
              className={`w-full flex items-center justify-between py-3 px-2 text-start transition-colors min-h-[48px] ${
                isCurrent ? 'bg-[#8C3B4D]/5' : 'hover:bg-[#FAF8F7]'
              }`}
            >
              <span className={`text-xs font-medium ${isCurrent ? 'text-[#8C3B4D]' : 'text-[#1E1818]'}`}>
                {t.timer.phases[pKey].name}
              </span>
              <span className="font-mono-num text-xs text-[#6B5E5B]">
                {Math.round(phase.durationSec / 60)} min
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
