import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Move,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  cloneFootTemplateAnchors,
  cloneHandTemplateAnchors,
  compressAndValidatePhoto,
  DEFAULT_PHOTO_TRANSFORM,
  STUDIO_FOOT_ANCHORS_LIGHT,
  STUDIO_HAND_ANCHORS_LIGHT,
} from '../data/canvasTemplates';
import { SKIN_TONES } from '../data/catalog';
import { TranslationDict } from '../i18n/translations';
import {
  CustomCanvasTemplate,
  FingerId,
  NailAnchor,
  PhotoTransform,
  StudioState,
  ToeId,
  UserCustomCanvases,
} from '../types/studio';
import { triggerTactile } from '../utils/haptics';
import { SingleNailPlate } from './NailCanvas';

interface CustomPhotoModalProps {
  isOpen: boolean;
  initialKind: 'hand' | 'foot';
  customCanvases: UserCustomCanvases;
  studioState: StudioState;
  onClose: () => void;
  onSaveCanvas: (
    kind: 'hand' | 'foot',
    template: CustomCanvasTemplate
  ) => Promise<{ cloudSynced: boolean; warning?: string }>;
  onDeleteCanvas: (kind: 'hand' | 'foot') => Promise<void>;
  t: TranslationDict;
}

const FINGER_KEYS: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const TOE_KEYS: ToeId[] = ['big', 'second', 'middle', 'fourth', 'pinky'];

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function renderAlignmentGuideSvg(kind: 'hand' | 'foot') {
  if (kind === 'hand') {
    return (
      <g
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeDasharray="5 4"
        strokeOpacity="0.9"
        className="pointer-events-none"
      >
        {/* Soft dark halo for visibility on bright skin */}
        <path
          d="M 105,392 L 104,282 C 88,266 64,236 52,208 C 44,189 58,175 74,186 C 86,195 96,216 104,228 L 103,102 C 103,82 130,82 131,102 L 135,178 L 138,83 C 138,63 168,63 168,83 L 169,176 L 173,103 C 174,84 201,85 201,104 L 201,185 L 210,143 C 214,126 237,130 234,148 L 222,256 C 219,282 210,308 205,332 L 205,392"
          stroke="#1E1818"
          strokeOpacity="0.35"
          strokeWidth="3.2"
          strokeDasharray="5 4"
        />
        <path d="M 105,392 L 104,282 C 88,266 64,236 52,208 C 44,189 58,175 74,186 C 86,195 96,216 104,228 L 103,102 C 103,82 130,82 131,102 L 135,178 L 138,83 C 138,63 168,63 168,83 L 169,176 L 173,103 C 174,84 201,85 201,104 L 201,185 L 210,143 C 214,126 237,130 234,148 L 222,256 C 219,282 210,308 205,332 L 205,392" />
      </g>
    );
  }

  return (
    <g
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeDasharray="5 4"
      strokeOpacity="0.9"
      className="pointer-events-none"
    >
      <path
        d="M 88,392 L 86,232 C 84,180 86,138 92,102 C 95,82 136,80 138,104 L 140,126 C 141,85 162,85 163,110 L 165,128 C 168,94 185,95 186,118 L 187,136 C 190,111 206,112 206,133 L 206,150 C 211,134 226,136 225,156 L 218,242 C 213,292 206,338 202,392"
        stroke="#1E1818"
        strokeOpacity="0.35"
        strokeWidth="3.2"
        strokeDasharray="5 4"
      />
      <path d="M 88,392 L 86,232 C 84,180 86,138 92,102 C 95,82 136,80 138,104 L 140,126 C 141,85 162,85 163,110 L 165,128 C 168,94 185,95 186,118 L 187,136 C 190,111 206,112 206,133 L 206,150 C 211,134 226,136 225,156 L 218,242 C 213,292 206,338 202,392" />
    </g>
  );
}

export const CustomPhotoModal: React.FC<CustomPhotoModalProps> = ({
  isOpen,
  initialKind,
  customCanvases,
  studioState,
  onClose,
  onSaveCanvas,
  onDeleteCanvas,
  t,
}) => {
  const uid = useId().replace(/:/g, '');
  const [kind, setKind] = useState<'hand' | 'foot'>(initialKind);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [photoTransform, setPhotoTransform] = useState<PhotoTransform>(DEFAULT_PHOTO_TRANSFORM);
  const [anchors, setAnchors] = useState<Record<string, NailAnchor>>(() =>
    cloneHandTemplateAnchors()
  );
  const [selectedAnchorId, setSelectedAnchorId] = useState<string>('index');
  const [showGuide, setShowGuide] = useState<boolean>(true);

  const [busy, setBusy] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const dragStateRef = useRef<
    | {
        mode: 'photo';
        startClientX: number;
        startClientY: number;
        origOffsetX: number;
        origOffsetY: number;
      }
    | {
        mode: 'anchor';
        anchorId: string;
        startSvgX: number;
        startSvgY: number;
        origX: number;
        origY: number;
      }
    | null
  >(null);

  // Sync kind & existing template when modal opens or tab changes
  useEffect(() => {
    if (!isOpen) return;
    setKind(initialKind);
  }, [isOpen, initialKind]);

  useEffect(() => {
    if (!isOpen) return;
    const existing = customCanvases[kind];
    if (existing) {
      setPhotoDataUrl(existing.photoDataUrl);
      setPhotoTransform({ ...existing.photoTransform });
      setAnchors(
        Object.fromEntries(Object.entries(existing.anchors).map(([k, v]) => [k, { ...v }]))
      );
    } else {
      setPhotoDataUrl('');
      setPhotoTransform({ ...DEFAULT_PHOTO_TRANSFORM });
      setAnchors(kind === 'hand' ? cloneHandTemplateAnchors() : cloneFootTemplateAnchors());
    }
    setSelectedAnchorId(kind === 'hand' ? 'index' : 'big');
    setErrorMsg(null);
    setStatusMsg(null);
  }, [isOpen, kind, customCanvases]);

  if (!isOpen) return null;

  const skin = SKIN_TONES.find((s) => s.id === studioState.skinToneId) || SKIN_TONES[1];
  const anchorOrder = kind === 'hand' ? FINGER_KEYS : TOE_KEYS;
  const presetBaseMap = kind === 'hand' ? STUDIO_HAND_ANCHORS_LIGHT : STUDIO_FOOT_ANCHORS_LIGHT;
  const activeAnchor = anchors[selectedAnchorId] || anchors[anchorOrder[0]];
  const baseRefAnchor =
    (presetBaseMap as Record<string, NailAnchor>)[selectedAnchorId] ||
    (presetBaseMap as Record<string, NailAnchor>)[anchorOrder[0]];

  const currentSizeRatio =
    activeAnchor && baseRefAnchor ? Number((activeAnchor.width / baseRefAnchor.width).toFixed(2)) : 1;

  const clientToSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 150, y: 200 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * 300;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * 400;
    return { x, y };
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const dataUrl = await compressAndValidatePhoto(file);
      setPhotoDataUrl(dataUrl);
      setPhotoTransform({ ...DEFAULT_PHOTO_TRANSFORM });
      setShowGuide(true);
      triggerTactile(10);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process photo.');
    } finally {
      setBusy(false);
    }
  };

  const handlePhotoPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!photoDataUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      mode: 'photo',
      startClientX: e.clientX,
      startClientY: e.clientY,
      origOffsetX: photoTransform.offsetX,
      origOffsetY: photoTransform.offsetY,
    };
  };

  const handleAnchorPointerDown = (
    e: React.PointerEvent<SVGGElement>,
    anchorId: string
  ) => {
    e.stopPropagation();
    const svg = svgRef.current;
    if (!svg) return;
    const coords = clientToSvgCoords(e.clientX, e.clientY);
    const current = anchors[anchorId];
    if (!current) return;

    setSelectedAnchorId(anchorId);
    triggerTactile(6);

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }

    dragStateRef.current = {
      mode: 'anchor',
      anchorId,
      startSvgX: coords.x,
      startSvgY: coords.y,
      origX: current.x,
      origY: current.y,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    if (drag.mode === 'photo') {
      const rect = svgRef.current?.getBoundingClientRect();
      const factorX = rect ? 300 / Math.max(1, rect.width) : 1;
      const factorY = rect ? 400 / Math.max(1, rect.height) : 1;
      const dx = (e.clientX - drag.startClientX) * factorX;
      const dy = (e.clientY - drag.startClientY) * factorY;
      setPhotoTransform((prev) => ({
        ...prev,
        offsetX: clamp(Math.round(drag.origOffsetX + dx), -140, 140),
        offsetY: clamp(Math.round(drag.origOffsetY + dy), -160, 160),
      }));
    } else if (drag.mode === 'anchor') {
      const coords = clientToSvgCoords(e.clientX, e.clientY);
      const dx = coords.x - drag.startSvgX;
      const dy = coords.y - drag.startSvgY;
      setAnchors((prev) => {
        const curr = prev[drag.anchorId];
        if (!curr) return prev;
        return {
          ...prev,
          [drag.anchorId]: {
            ...curr,
            x: clamp(Math.round((drag.origX + dx) * 10) / 10, 18, 282),
            y: clamp(Math.round((drag.origY + dy) * 10) / 10, 24, 382),
          },
        };
      });
    }
  };

  const handleStagePointerUp = () => {
    dragStateRef.current = null;
  };

  const handleChangeNailSize = (scaleRatio: number) => {
    if (!baseRefAnchor) return;
    setAnchors((prev) => {
      const curr = prev[selectedAnchorId];
      if (!curr) return prev;
      return {
        ...prev,
        [selectedAnchorId]: {
          ...curr,
          width: Math.round(baseRefAnchor.width * scaleRatio * 10) / 10,
          baseHeight: Math.round(baseRefAnchor.baseHeight * scaleRatio * 10) / 10,
        },
      };
    });
  };

  const handleChangeNailAngle = (angle: number) => {
    setAnchors((prev) => {
      const curr = prev[selectedAnchorId];
      if (!curr) return prev;
      return {
        ...prev,
        [selectedAnchorId]: {
          ...curr,
          angle,
        },
      };
    });
  };

  const handleResetTemplate = () => {
    triggerTactile(8);
    setPhotoTransform({ ...DEFAULT_PHOTO_TRANSFORM });
    setAnchors(kind === 'hand' ? cloneHandTemplateAnchors() : cloneFootTemplateAnchors());
    setStatusMsg(null);
  };

  const handleRemovePhoto = async () => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await onDeleteCanvas(kind);
      setPhotoDataUrl('');
      setPhotoTransform({ ...DEFAULT_PHOTO_TRANSFORM });
      setAnchors(kind === 'hand' ? cloneHandTemplateAnchors() : cloneFootTemplateAnchors());
      triggerTactile(8);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to remove photo.');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!photoDataUrl) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const template: CustomCanvasTemplate = {
        photoDataUrl,
        photoTransform,
        anchors,
        updatedAt: new Date().toISOString(),
      };
      const res = await onSaveCanvas(kind, template);
      triggerTactile(12);
      if (res.warning) {
        setStatusMsg(`${t.customPhoto.savedLocal} (${res.warning})`);
      } else {
        setStatusMsg(res.cloudSynced ? t.customPhoto.savedCloud : t.customPhoto.savedLocal);
      }
      window.setTimeout(() => {
        onClose();
      }, 650);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save photo template.');
    } finally {
      setBusy(false);
    }
  };

  const transformCss = `translate(${(photoTransform.offsetX / 300) * 100}%, ${(photoTransform.offsetY / 400) * 100}%) scale(${photoTransform.scale}) rotate(${photoTransform.rotation}deg)`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1E1818]/55 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto studio-scroll rounded-3xl bg-[#FAF8F7] border border-[#E8E2E0] p-5 sm:p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 end-4 rounded-full p-2 text-[#6B5E5B] hover:text-[#1E1818] hover:bg-[#E8E2E0]/50 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pe-10">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1818]">
            {t.customPhoto.modalTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#6B5E5B] leading-relaxed">
            {t.customPhoto.modalSubtitle}
          </p>
        </div>

        {/* Hand / Foot Switcher + Guide Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 rounded-xl border border-[#E8E2E0] bg-white p-1">
            <button
              type="button"
              onClick={() => {
                triggerTactile(6);
                setKind('hand');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
                kind === 'hand'
                  ? 'bg-[#8C3B4D] text-white'
                  : 'text-[#6B5E5B] hover:text-[#1E1818]'
              }`}
            >
              {t.customPhoto.handTab}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerTactile(6);
                setKind('foot');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
                kind === 'foot'
                  ? 'bg-[#8C3B4D] text-white'
                  : 'text-[#6B5E5B] hover:text-[#1E1818]'
              }`}
            >
              {t.customPhoto.footTab}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-3 py-2 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D]/50 transition-colors min-h-[38px]"
          >
            {showGuide ? <Eye className="w-3.5 h-3.5 text-[#8C3B4D]" /> : <EyeOff className="w-3.5 h-3.5 text-[#6B5E5B]" />}
            <span>{t.customPhoto.toggleGuide}</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-[minmax(0,320px)_1fr] gap-5 items-start">
          {/* Interactive 3:4 Template Calibration Stage */}
          <div className="flex flex-col items-center">
            <div
              onPointerDown={handlePhotoPointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className={`relative w-full max-w-[320px] aspect-[3/4] rounded-3xl overflow-hidden border border-[#E8E2E0] bg-[#ECE5E0] shadow-inner touch-none select-none ${
                photoDataUrl ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              {photoDataUrl ? (
                <img
                  src={photoDataUrl}
                  alt={kind === 'hand' ? t.customPhoto.handTab : t.customPhoto.footTab}
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  style={{
                    transform: transformCss,
                    transformOrigin: 'center center',
                  }}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-2 pointer-events-none">
                  <Camera className="w-8 h-8 text-[#8C3B4D]/75" />
                  <p className="text-xs font-medium text-[#1E1818]">
                    {t.customPhoto.guideHint}
                  </p>
                </div>
              )}

              <svg
                ref={svgRef}
                viewBox="0 0 300 400"
                className="relative z-[5] w-full h-full"
              >
                {showGuide && renderAlignmentGuideSvg(kind)}

                {photoDataUrl &&
                  anchorOrder.map((id) => {
                    const anchor = anchors[id];
                    if (!anchor) return null;
                    const isSel = selectedAnchorId === id;
                    const design =
                      kind === 'hand'
                        ? studioState.nails[id as FingerId]
                        : studioState.toes[id as ToeId];

                    return (
                      <g
                        key={id}
                        transform={`translate(${anchor.x}, ${anchor.y}) rotate(${anchor.angle})`}
                        onPointerDown={(e) => handleAnchorPointerDown(e, id)}
                        className="cursor-move"
                      >
                        <SingleNailPlate
                          idPrefix={`${uid}-cal-${id}`}
                          design={design}
                          shape={
                            kind === 'hand'
                              ? studioState.shape
                              : id === 'pinky'
                                ? 'oval'
                                : 'squoval'
                          }
                          length={kind === 'hand' ? studioState.length : 'short'}
                          width={anchor.width}
                          baseHeight={anchor.baseHeight}
                          isSelected={isSel}
                          skin={skin}
                          label={
                            kind === 'hand'
                              ? t.fingers[id as FingerId]
                              : t.toes[id as ToeId]
                          }
                        />
                        {/* Cuticle drag handle */}
                        <circle
                          cx={0}
                          cy={0}
                          r={isSel ? 4.4 : 3.2}
                          fill={isSel ? '#8C3B4D' : '#FFFFFF'}
                          stroke="#1E1818"
                          strokeWidth="1"
                          opacity={0.92}
                        />
                      </g>
                    );
                  })}
              </svg>
            </div>

            {photoDataUrl && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#6B5E5B]">
                <Move className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
                <span>{t.customPhoto.dragHint}</span>
              </p>
            )}
          </div>

          {/* Right Controls Column */}
          <div className="space-y-4">
            {/* Hidden file inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Upload / Camera Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8C3B4D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#732F3E] transition-colors min-h-[44px] disabled:opacity-60"
              >
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span>{t.customPhoto.choosePhoto}</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E2E0] bg-white px-4 py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D]/50 transition-colors min-h-[44px] disabled:opacity-60"
              >
                <Camera className="w-4 h-4 text-[#8C3B4D] shrink-0" />
                <span>{t.customPhoto.takePhoto}</span>
              </button>
            </div>

            {/* Alignment Sliders (Active once photo is uploaded) */}
            {photoDataUrl ? (
              <>
                {/* Photo Fit Into Template */}
                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#1E1818]">{t.customPhoto.photoZoom}</span>
                      <span className="font-mono-num text-[#6B5E5B]">
                        {Math.round(photoTransform.scale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={2.2}
                      step={0.02}
                      value={photoTransform.scale}
                      onChange={(e) =>
                        setPhotoTransform((p) => ({ ...p, scale: Number(e.target.value) }))
                      }
                      className="w-full accent-[#8C3B4D]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#1E1818]">{t.customPhoto.photoRotate}</span>
                      <span className="font-mono-num text-[#6B5E5B]">
                        {photoTransform.rotation}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-35}
                      max={35}
                      step={1}
                      value={photoTransform.rotation}
                      onChange={(e) =>
                        setPhotoTransform((p) => ({ ...p, rotation: Number(e.target.value) }))
                      }
                      className="w-full accent-[#8C3B4D]"
                    />
                  </div>
                </div>

                {/* Per-Nail Calibration */}
                <div className="rounded-2xl border border-[#E8E2E0] bg-white p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1E1818]">
                      {t.customPhoto.selectedNailLabel}:{' '}
                      <span className="text-[#8C3B4D]">
                        {kind === 'hand'
                          ? t.fingers[selectedAnchorId as FingerId]
                          : t.toes[selectedAnchorId as ToeId]}
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {anchorOrder.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          triggerTactile(6);
                          setSelectedAnchorId(id);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors min-h-[34px] ${
                          selectedAnchorId === id
                            ? 'bg-[#8C3B4D] text-white'
                            : 'bg-[#FAF8F7] text-[#6B5E5B] border border-[#E8E2E0]'
                        }`}
                      >
                        {kind === 'hand'
                          ? t.fingers[id as FingerId]
                          : t.toes[id as ToeId]}
                      </button>
                    ))}
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#1E1818]">{t.customPhoto.nailSize}</span>
                      <span className="font-mono-num text-[#6B5E5B]">
                        {Math.round(currentSizeRatio * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.45}
                      step={0.03}
                      value={clamp(currentSizeRatio, 0.65, 1.45)}
                      onChange={(e) => handleChangeNailSize(Number(e.target.value))}
                      className="w-full accent-[#8C3B4D]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#1E1818]">{t.customPhoto.nailTilt}</span>
                      <span className="font-mono-num text-[#6B5E5B]">
                        {Math.round(activeAnchor?.angle ?? 0)}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-35}
                      max={35}
                      step={1}
                      value={activeAnchor?.angle ?? 0}
                      onChange={(e) => handleChangeNailAngle(Number(e.target.value))}
                      className="w-full accent-[#8C3B4D]"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#E8E2E0] bg-white/70 p-4 text-xs text-[#6B5E5B] leading-relaxed">
                {t.customPhoto.guideHint}
              </div>
            )}

            {errorMsg && (
              <p className="rounded-xl border border-[#8C3B4D]/30 bg-[#8C3B4D]/10 px-3 py-2 text-xs text-[#8C3B4D]">
                {errorMsg}
              </p>
            )}

            {statusMsg && (
              <p className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600/25 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 w-full">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </p>
            )}

            {/* Footer Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!photoDataUrl || busy}
                  onClick={handleResetTemplate}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-3 py-2.5 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D]/50 transition-colors min-h-[42px] disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.customPhoto.resetTemplate}</span>
                </button>

                {customCanvases[kind] && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2E0] bg-white px-3 py-2.5 text-xs font-medium text-[#8C3B4D] hover:bg-[#8C3B4D]/5 transition-colors min-h-[42px] disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.customPhoto.removePhoto}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={!photoDataUrl || busy}
                onClick={handleSave}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E1818] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#332A2A] transition-colors min-h-[44px] disabled:opacity-50 ms-auto"
              >
                <Check className="w-4 h-4" />
                <span>{busy ? t.customPhoto.saving : t.customPhoto.saveAndUse}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
