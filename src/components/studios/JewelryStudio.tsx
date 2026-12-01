import React, { useId, useRef, useState } from 'react';
import { BookmarkPlus, Camera, Crown, Download, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { JEWELRY_METALS } from '../../data/beautyCatalogs';
import { getStudioHandPreset } from '../../data/canvasTemplates';
import { SKIN_TONES } from '../../data/catalog';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { TranslationDict } from '../../i18n/translations';
import { exportBeautyTechCardPng } from '../../services/beautyVaultService';
import { track } from '../../services/track';
import {
  BraceletStyle,
  CroppedPhotoMap,
  CroppedZoneKey,
  EarringStyle,
  FingerId,
  JewelryMetal,
  JewelryState,
  NecklaceLength,
  NecklacePendant,
  RingStyle,
  StudioState,
  UserCustomCanvases,
} from '../../types/studio';
import { SingleNailPlate } from '../NailCanvas';

interface JewelryStudioProps {
  state: JewelryState;
  nailState: StudioState;
  customCanvases: UserCustomCanvases;
  croppedPhotos: CroppedPhotoMap;
  isPro: boolean;
  copy: BeautyCopy;
  t: TranslationDict;
  onChange: (next: JewelryState) => void;
  onOpenNailCustomPhoto: () => void;
  onOpenCroppedPhoto: (zone: CroppedZoneKey) => void;
  onRemoveCroppedPhoto: (zone: CroppedZoneKey) => void;
  onGoToNailStudio: () => void;
  onSaveLook: () => void;
  onRequirePro: () => void;
}

const FINGER_LIST: FingerId[] = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const RING_FINGERS: Array<'index' | 'middle' | 'ring' | 'pinky'> = ['index', 'middle', 'ring', 'pinky'];

function ringBandPosition(anchor: { x: number; y: number; angle: number }, finger: 'index' | 'middle' | 'ring' | 'pinky') {
  const distMap = { index: 112, middle: 122, ring: 112, pinky: 92 };
  const dist = distMap[finger];
  const rad = (anchor.angle * Math.PI) / 180;
  return {
    x: anchor.x - Math.sin(rad) * dist,
    y: anchor.y + Math.cos(rad) * dist,
  };
}

export const JewelryStudio: React.FC<JewelryStudioProps> = ({
  state,
  nailState,
  customCanvases,
  croppedPhotos,
  isPro,
  copy,
  t,
  onChange,
  onOpenNailCustomPhoto,
  onOpenCroppedPhoto,
  onRemoveCroppedPhoto,
  onGoToNailStudio,
  onSaveLook,
  onRequirePro,
}) => {
  const uid = useId().replace(/:/g, '');
  const [usePhotoBg, setUsePhotoBg] = useState<'studio' | 'photo'>('studio');
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const skin = SKIN_TONES.find((s) => s.id === nailState.skinToneId) || SKIN_TONES[1];
  const metalPalette = JEWELRY_METALS.find((m) => m.id === state.metal) || JEWELRY_METALS[0];

  const studioHand = getStudioHandPreset(nailState.skinToneId);
  const customHand = customCanvases.hand;
  const handUsingCustom = nailState.canvasBackgroundMode === 'custom_photo' && Boolean(customHand?.photoDataUrl);
  const handAnchors = handUsingCustom && customHand ? customHand.anchors : studioHand.anchors;

  const neckPhoto = croppedPhotos.neck;
  const earPhoto = croppedPhotos.ear;

  const euNum = parseFloat(state.ringSizeEu) || 52;
  const ringDiameterMm = (euNum / Math.PI).toFixed(1);

  const handleExportCard = () => {
    track('ExportClicked', { feature: isPro ? 'jewelry_card_hd' : 'jewelry_card_preview' });
    exportBeautyTechCardPng({
      brandName: nailState.brandName,
      cardTitle: copy.jewelry.techCardTitle,
      subtitle: `${copy.jewelry.zones[state.zone]} · ${copy.jewelry.metals[state.metal]}`,
      swatches: [
        { label: copy.jewelry.metals[state.metal], hex: metalPalette.primary },
        { label: t.shapes[nailState.shape], hex: nailState.nails[state.ringFinger].color },
      ],
      rows: [
        { label: copy.jewelry.metalLabel, value: copy.jewelry.metals[state.metal] },
        { label: copy.jewelry.ringStyleLabel, value: `${copy.jewelry.ringStyles[state.ringStyle]} (${t.fingers[state.ringFinger]})` },
        { label: copy.jewelry.braceletToggle, value: state.showBracelet ? copy.jewelry.braceletStyles[state.braceletStyle] : '—' },
        { label: copy.jewelry.necklaceLengthLabel, value: `${copy.jewelry.lengths[state.necklaceLength]} · ${copy.jewelry.pendants[state.necklacePendant]}` },
        { label: copy.jewelry.earPrimaryLabel, value: copy.jewelry.earStyles[state.earPrimary] },
        { label: copy.jewelry.placementTitle, value: `Ring EU ${state.ringSizeEu} (${ringDiameterMm} mm) · Wrist ${state.wristCm} cm` },
      ],
      footerNote: `${nailState.brandName} · ${copy.privacyBadge}`,
      fileName: `jewelry-spec-${state.zone}.png`,
      watermarked: !isPro,
    });
    if (!isPro) {
      onRequirePro();
    }
  };

  const renderMetalDefs = () => (
    <defs>
      <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={metalPalette.highlight} />
        <stop offset="45%" stopColor={metalPalette.primary} />
        <stop offset="100%" stopColor={metalPalette.shadow} />
      </linearGradient>
      <linearGradient id={`${uid}-metal-v`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={metalPalette.highlight} />
        <stop offset="50%" stopColor={metalPalette.primary} />
        <stop offset="100%" stopColor={metalPalette.shadow} />
      </linearGradient>
      <radialGradient id={`${uid}-gem`} cx="35%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="45%" stopColor="#EAF2F8" />
        <stop offset="100%" stopColor="#B8C7D6" />
      </radialGradient>
      <radialGradient id={`${uid}-pearl`} cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#F5EFE8" />
        <stop offset="100%" stopColor="#D4C7BA" />
      </radialGradient>
      <filter id={`${uid}-drop`} x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#1E1818" floodOpacity="0.28" />
      </filter>
    </defs>
  );

  const renderHandWristCanvas = () => {
    const anchor = handAnchors[state.ringFinger] || studioHand.anchors.ring;
    const pos = ringBandPosition(anchor, state.ringFinger);
    const ringW = state.ringFinger === 'pinky' ? 23 : 27;

    const handTransformCss =
      handUsingCustom && customHand
        ? `translate(${customHand.photoTransform.offsetX}px, ${customHand.photoTransform.offsetY}px) scale(${customHand.photoTransform.scale}) rotate(${customHand.photoTransform.rotation}deg)`
        : undefined;

    return (
      <div
        onPointerDown={(e) => {
          dragRef.current = {
            x: e.clientX,
            y: e.clientY,
            ox: state.transform.offsetX,
            oy: state.transform.offsetY,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = Math.max(-70, Math.min(70, dragRef.current.ox + (e.clientX - dragRef.current.x) * 0.6));
          const dy = Math.max(-70, Math.min(70, dragRef.current.oy + (e.clientY - dragRef.current.y) * 0.6));
          onChange({ ...state, transform: { ...state.transform, offsetX: Math.round(dx), offsetY: Math.round(dy) } });
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onPointerLeave={() => {
          dragRef.current = null;
        }}
        className="relative w-full max-w-[260px] sm:max-w-[340px] aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F4EFEA] border border-[#E5DDDB] shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none touch-none"
      >
        <img
          src={handUsingCustom && customHand ? customHand.photoDataUrl : studioHand.src}
          alt={t.handCanvas}
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          style={{
            filter: handUsingCustom ? undefined : studioHand.filter,
            transform: handTransformCss,
          }}
        />

        <svg viewBox="0 0 300 400" className="relative z-10 w-full h-full">
          {renderMetalDefs()}

          {/* Live Synced Painted Nails from Nail Studio */}
          {FINGER_LIST.map((fid) => {
            const a = handAnchors[fid];
            if (!a) return null;
            return (
              <g key={fid} transform={`translate(${a.x}, ${a.y}) rotate(${a.angle})`}>
                <SingleNailPlate
                  idPrefix={`${uid}-jnail-${fid}`}
                  design={nailState.nails[fid]}
                  shape={nailState.shape}
                  length={nailState.length}
                  width={a.width}
                  baseHeight={a.baseHeight}
                  isSelected={false}
                  skin={skin}
                  label={t.fingers[fid]}
                />
              </g>
            );
          })}

          {/* Interactive Ring Overlay */}
          <g
            transform={`translate(${pos.x + state.transform.offsetX * 0.45}, ${pos.y + state.transform.offsetY * 0.45}) rotate(${anchor.angle + state.transform.rotation}) scale(${state.transform.scale})`}
            filter={`url(#${uid}-drop)`}
          >
            {state.ringStyle === 'double_stack' ? (
              <>
                <rect x={-ringW / 2} y={-6} width={ringW} height={4.2} rx={2} fill={`url(#${uid}-metal)`} />
                <rect x={-ringW / 2} y={1} width={ringW} height={4.2} rx={2} fill={`url(#${uid}-metal)`} />
                <circle cx={-4} cy={-4} r={2} fill={`url(#${uid}-gem)`} />
                <circle cx={4} cy={3} r={2.2} fill={`url(#${uid}-gem)`} />
              </>
            ) : state.ringStyle === 'signet' ? (
              <>
                <rect x={-ringW / 2} y={-3} width={ringW} height={6.5} rx={3} fill={`url(#${uid}-metal)`} />
                <ellipse cx={0} cy={0} rx={7} ry={5.5} fill={`url(#${uid}-metal-v)`} stroke={metalPalette.highlight} strokeWidth={0.8} />
              </>
            ) : state.ringStyle === 'pearl_bypass' ? (
              <>
                <path
                  d={`M ${-ringW / 2} 1 Q 0 5 ${ringW / 2} -1`}
                  fill="none"
                  stroke={`url(#${uid}-metal)`}
                  strokeWidth={3.6}
                  strokeLinecap="round"
                />
                <circle cx={-4} cy={-1.5} r={4.2} fill={`url(#${uid}-pearl)`} />
                <circle cx={5} cy={1.5} r={3.4} fill={`url(#${uid}-pearl)`} />
              </>
            ) : state.ringStyle === 'pave_band' ? (
              <>
                <rect x={-ringW / 2} y={-3.2} width={ringW} height={6.4} rx={3} fill={`url(#${uid}-metal)`} />
                {[-8, -4, 0, 4, 8].map((dx) => (
                  <circle key={dx} cx={dx} cy={0} r={1.8} fill={`url(#${uid}-gem)`} />
                ))}
              </>
            ) : (
              <>
                <rect x={-ringW / 2} y={-2.8} width={ringW} height={5.6} rx={2.8} fill={`url(#${uid}-metal)`} />
                <polygon points="0,-7 4.5,-2.5 0,2 -4.5,-2.5" fill={`url(#${uid}-gem)`} stroke={metalPalette.highlight} strokeWidth={0.7} />
              </>
            )}
          </g>

          {/* Interactive Wrist Bracelet Overlay */}
          {state.showBracelet && (
            <g
              transform={`translate(${150 + state.transform.offsetX * 0.3}, ${348 + state.transform.offsetY * 0.35}) rotate(${state.transform.rotation * 0.5}) scale(${state.transform.scale})`}
              filter={`url(#${uid}-drop)`}
            >
              {state.braceletStyle === 'oval_bangle' ? (
                <path
                  d="M -52 -4 Q 0 18 52 -4"
                  fill="none"
                  stroke={`url(#${uid}-metal)`}
                  strokeWidth={8}
                  strokeLinecap="round"
                />
              ) : state.braceletStyle === 'minimal_cuff' ? (
                <path
                  d="M -50 -2 Q 0 16 50 -2"
                  fill="none"
                  stroke={`url(#${uid}-metal)`}
                  strokeWidth={4.5}
                  strokeLinecap="round"
                />
              ) : state.braceletStyle === 'pearl_chain' ? (
                <>
                  <path d="M -52 -4 Q 0 18 52 -4" fill="none" stroke={`url(#${uid}-metal)`} strokeWidth={2.5} />
                  {[-38, -23, -8, 8, 23, 38].map((px) => (
                    <circle key={px} cx={px} cy={px === -8 || px === 8 ? 6 : 2} r={4.2} fill={`url(#${uid}-pearl)`} />
                  ))}
                </>
              ) : (
                <>
                  <path d="M -52 -4 Q 0 18 52 -4" fill="none" stroke={`url(#${uid}-metal)`} strokeWidth={5.5} strokeLinecap="round" />
                  {[-42, -30, -18, -6, 6, 18, 30, 42].map((dx, i) => (
                    <circle
                      key={dx}
                      cx={dx}
                      cy={Math.round((1 - (dx * dx) / 2800) * 8 - 1)}
                      r={2.5}
                      fill={`url(#${uid}-gem)`}
                    />
                  ))}
                </>
              )}
            </g>
          )}
        </svg>
      </div>
    );
  };

  const renderNeckCanvas = () => {
    const dropDepth =
      state.necklaceLength === 'choker_35' ? 168 : state.necklaceLength === 'princess_45' ? 220 : 272;
    const hasPhoto = usePhotoBg === 'photo' && Boolean(neckPhoto);

    return (
      <div
        onPointerDown={(e) => {
          dragRef.current = { x: e.clientX, y: e.clientY, ox: state.transform.offsetX, oy: state.transform.offsetY };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = Math.max(-70, Math.min(70, dragRef.current.ox + (e.clientX - dragRef.current.x) * 0.6));
          const dy = Math.max(-70, Math.min(70, dragRef.current.oy + (e.clientY - dragRef.current.y) * 0.6));
          onChange({ ...state, transform: { ...state.transform, offsetX: Math.round(dx), offsetY: Math.round(dy) } });
        }}
        onPointerUp={() => { dragRef.current = null; }}
        onPointerLeave={() => { dragRef.current = null; }}
        className="relative w-full max-w-[260px] sm:max-w-[340px] aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F5EFEA] border border-[#E5DDDB] shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none touch-none"
      >
        {hasPhoto && neckPhoto ? (
          <img
            src={neckPhoto}
            alt={copy.jewelry.zones.neck}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        ) : null}

        <svg viewBox="0 0 300 400" className="relative z-10 w-full h-full">
          {renderMetalDefs()}
          {!hasPhoto && (
            <g>
              <rect width="300" height="400" fill="#F4EDE8" />
              {/* Cropped Neck & Collarbone Luxury Silhouette (No Full Face) */}
              <path
                d="M102 0 L104 95 C104 135 72 162 18 190 L0 202 L0 400 L300 400 L300 202 L282 190 C228 162 196 135 196 95 L198 0 Z"
                fill={skin.base}
              />
              <path
                d="M102 0 L104 95 C104 115 95 130 84 142 C118 158 182 158 216 142 C205 130 196 115 196 95 L198 0 Z"
                fill={skin.shadow}
                opacity={0.28}
              />
              {/* Soft collarbone definition */}
              <path d="M52 208 Q108 194 142 206" fill="none" stroke={skin.creases} strokeWidth={2} opacity={0.45} />
              <path d="M248 208 Q192 194 158 206" fill="none" stroke={skin.creases} strokeWidth={2} opacity={0.45} />
              {/* Silk Ivory Bustier Edge */}
              <path d="M0 326 Q150 306 300 326 L300 400 L0 400 Z" fill="#FAF8F7" stroke="#E5DDDB" strokeWidth={1.5} />
            </g>
          )}

          <g
            transform={`translate(${state.transform.offsetX * 0.45}, ${state.transform.offsetY * 0.45}) rotate(${state.transform.rotation}, 150, 180) scale(${state.transform.scale})`}
            style={{ transformOrigin: '150px 180px' }}
            filter={`url(#${uid}-drop)`}
          >
            {state.necklaceLayering && (
              <path
                d="M 88 124 Q 150 176 212 124"
                fill="none"
                stroke={`url(#${uid}-metal)`}
                strokeWidth={2.2}
                strokeDasharray="2 1.5"
              />
            )}

            <path
              d={`M 82 114 Q 150 ${dropDepth} 218 114`}
              fill="none"
              stroke={`url(#${uid}-metal)`}
              strokeWidth={2.8}
              strokeLinecap="round"
            />

            {/* Pendant */}
            <g transform={`translate(150, ${(114 + dropDepth) / 2 + 12})`}>
              {state.necklacePendant === 'medallion' ? (
                <>
                  <circle cx={0} cy={12} r={11} fill={`url(#${uid}-metal-v)`} stroke={metalPalette.highlight} strokeWidth={1} />
                  <circle cx={0} cy={12} r={7.2} fill="none" stroke={metalPalette.shadow} strokeWidth={0.9} />
                </>
              ) : state.necklacePendant === 'baroque_pearl' ? (
                <>
                  <line x1={0} y1={0} x2={0} y2={7} stroke={`url(#${uid}-metal)`} strokeWidth={2} />
                  <ellipse cx={0} cy={14} rx={7} ry={9} fill={`url(#${uid}-pearl)`} />
                </>
              ) : state.necklacePendant === 'bar_pendant' ? (
                <rect x={-16} y={4} width={32} height={4.5} rx={2.2} fill={`url(#${uid}-metal)`} />
              ) : (
                <>
                  <line x1={0} y1={0} x2={0} y2={6} stroke={`url(#${uid}-metal)`} strokeWidth={1.8} />
                  <polygon points="0,4 6,12 0,20 -6,12" fill={`url(#${uid}-gem)`} stroke={metalPalette.highlight} strokeWidth={1} />
                </>
              )}
            </g>
          </g>
        </svg>
      </div>
    );
  };

  const renderEarCanvas = () => {
    const hasPhoto = usePhotoBg === 'photo' && Boolean(earPhoto);

    return (
      <div
        onPointerDown={(e) => {
          dragRef.current = { x: e.clientX, y: e.clientY, ox: state.transform.offsetX, oy: state.transform.offsetY };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return;
          const dx = Math.max(-70, Math.min(70, dragRef.current.ox + (e.clientX - dragRef.current.x) * 0.6));
          const dy = Math.max(-70, Math.min(70, dragRef.current.oy + (e.clientY - dragRef.current.y) * 0.6));
          onChange({ ...state, transform: { ...state.transform, offsetX: Math.round(dx), offsetY: Math.round(dy) } });
        }}
        onPointerUp={() => { dragRef.current = null; }}
        onPointerLeave={() => { dragRef.current = null; }}
        className="relative w-full max-w-[260px] sm:max-w-[340px] aspect-[3/4] rounded-2xl lg:rounded-3xl overflow-hidden bg-[#F5EFEA] border border-[#E5DDDB] shadow-[0_14px_32px_rgba(30,24,24,0.10)] select-none touch-none"
      >
        {hasPhoto && earPhoto ? (
          <img
            src={earPhoto}
            alt={copy.jewelry.zones.ear}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        ) : null}

        <svg viewBox="0 0 300 400" className="relative z-10 w-full h-full">
          {renderMetalDefs()}
          {!hasPhoto && (
            <g>
              <rect width="300" height="400" fill="#F2EBE6" />
              {/* Cropped Neck/Jaw & Ear Profile */}
              <path d="M 0 0 L 148 0 C 145 140 135 280 120 400 L 0 400 Z" fill={skin.base} />
              <path d="M 0 0 L 96 0 C 82 95 70 210 68 330 L 0 330 Z" fill="#3B2A23" opacity={0.92} />
              {/* Sculpted Ear */}
              <path
                d="M 122 146 C 122 104 176 92 192 132 C 204 162 192 204 176 232 C 166 250 156 276 136 274 C 118 272 114 252 118 232"
                fill={skin.base}
                stroke={skin.shadow}
                strokeWidth={2}
              />
              <path
                d="M 136 154 C 146 130 174 134 178 162 C 180 186 164 214 148 222"
                fill="none"
                stroke={skin.creases}
                strokeWidth={2}
                opacity={0.65}
              />
            </g>
          )}

          <g
            transform={`translate(${state.transform.offsetX * 0.45}, ${state.transform.offsetY * 0.45}) rotate(${state.transform.rotation}, 148, 250) scale(${state.transform.scale})`}
            style={{ transformOrigin: '148px 250px' }}
            filter={`url(#${uid}-drop)`}
          >
            {/* Primary Lobe Piece */}
            <g transform="translate(136, 266)">
              {state.earPrimary === 'diamond_stud' ? (
                <polygon points="0,-6 6,0 0,6 -6,0" fill={`url(#${uid}-gem)`} stroke={`url(#${uid}-metal)`} strokeWidth={2} />
              ) : state.earPrimary === 'sculpted_drop' ? (
                <>
                  <circle cx={0} cy={0} r={4} fill={`url(#${uid}-metal)`} />
                  <path d="M -5 10 Q 0 32 5 10 Z" fill={`url(#${uid}-metal-v)`} />
                  <ellipse cx={0} cy={28} rx={5.5} ry={7.5} fill={`url(#${uid}-pearl)`} />
                </>
              ) : state.earPrimary === 'pearl_crawler' ? (
                <>
                  <circle cx={0} cy={0} r={5} fill={`url(#${uid}-pearl)`} />
                  <circle cx={8} cy={-8} r={4} fill={`url(#${uid}-pearl)`} />
                  <circle cx={14} cy={-16} r={3} fill={`url(#${uid}-pearl)`} />
                </>
              ) : (
                <circle cx={0} cy={12} r={14} fill="none" stroke={`url(#${uid}-metal)`} strokeWidth={4.2} />
              )}
            </g>

            {/* 2nd Piercing Stud */}
            {state.earSecondPiercing && (
              <circle cx={155} cy={246} r={3.6} fill={`url(#${uid}-gem)`} stroke={`url(#${uid}-metal)`} strokeWidth={1.3} />
            )}

            {/* Helix Cuff */}
            {state.earHelixCuff && (
              <path
                d="M 178 148 Q 196 150 184 166"
                fill="none"
                stroke={`url(#${uid}-metal)`}
                strokeWidth={4.4}
                strokeLinecap="round"
              />
            )}
          </g>
        </svg>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-6 items-start">
      {/* Interactive Stage */}
      <section className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white/95 backdrop-blur-md p-3.5 sm:p-6 flex flex-col items-center justify-between gap-3.5 sm:gap-4 min-h-0 lg:min-h-[600px]">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 text-[#5C504E]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
            <span>{copy.privacyBadge}</span>
          </div>

          {state.zone === 'hand_wrist' ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenNailCustomPhoto}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-3 py-1.5 text-xs font-medium text-[#1E1818] hover:border-[#8C3B4D] whitespace-nowrap"
              >
                <Camera className="w-3.5 h-3.5 text-[#8C3B4D]" />
                <span>{t.customPhoto.uploadBtn}</span>
              </button>
              <button
                type="button"
                onClick={onGoToNailStudio}
                className="text-xs font-semibold text-[#8C3B4D] hover:underline whitespace-nowrap"
              >
                {copy.jewelry.editNailsShortcut}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setUsePhotoBg('studio')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  usePhotoBg === 'studio' ? 'bg-[#1E1818] text-white' : 'bg-[#FAF8F7] text-[#5C504E]'
                }`}
              >
                {copy.useStudioModelBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  const zoneKey = state.zone === 'neck' ? 'neck' : 'ear';
                  const hasExisting = (zoneKey === 'neck' && neckPhoto) || (zoneKey === 'ear' && earPhoto);
                  if (hasExisting && usePhotoBg === 'studio') {
                    setUsePhotoBg('photo');
                  } else {
                    onOpenCroppedPhoto(zoneKey);
                    setUsePhotoBg('photo');
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                  usePhotoBg === 'photo' ? 'bg-[#8C3B4D] text-white' : 'bg-[#FAF8F7] text-[#1E1818]'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{copy.uploadCroppedBtn}</span>
              </button>
              {((state.zone === 'neck' && neckPhoto) || (state.zone === 'ear' && earPhoto)) && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveCroppedPhoto(state.zone === 'neck' ? 'neck' : 'ear');
                    setUsePhotoBg('studio');
                  }}
                  className="text-[11px] text-[#6B5E5B] hover:text-[#8C3B4D] px-1.5"
                >
                  {copy.removePhotoBtn}
                </button>
              )}
            </div>
          )}
        </div>

        {state.zone === 'hand_wrist'
          ? renderHandWristCanvas()
          : state.zone === 'neck'
            ? renderNeckCanvas()
            : renderEarCanvas()}

        {/* Bottom Studio Action Strip */}
        <div className="w-full pt-3 border-t border-[#E5DDDB] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#5C504E]">
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: metalPalette.primary }}
            />
            <span className="font-medium text-[#1E1818]">{copy.jewelry.metals[state.metal]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num tabular-nums">
              EU {state.ringSizeEu} ({ringDiameterMm} mm) · {state.wristCm} cm
            </span>
          </div>

          <div className="w-full sm:w-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveLook}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFD5D2] bg-white px-3 py-2 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] whitespace-nowrap min-h-[38px]"
            >
              <BookmarkPlus className="w-3.5 h-3.5 text-[#8C3B4D]" />
              <span>{copy.saveToLookbookBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCard}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8C3B4D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#752E3E] whitespace-nowrap min-h-[38px]"
            >
              {isPro ? <Download className="w-3.5 h-3.5" /> : <Crown className="w-3.5 h-3.5 text-[#E3C58E]" />}
              <span>{copy.exportTechCardBtn}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Right Control Inspector */}
      <aside className="rounded-2xl sm:rounded-3xl border border-[#E5DDDB] bg-white/95 backdrop-blur-md p-4 sm:p-6 space-y-5">
        <div className="pb-4 border-b border-[#E5DDDB]">
          <h2 className="font-display text-2xl text-[#1E1818]">{copy.jewelry.title}</h2>
          <p className="text-xs text-[#6B5E5B] mt-1 leading-relaxed">{copy.jewelry.subtitle}</p>
        </div>

        {/* Zone Switcher */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.zoneLabel}</div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#FAF8F7] border border-[#E5DDDB]">
            {(['hand_wrist', 'neck', 'ear'] as const).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => onChange({ ...state, zone: z })}
                className={`py-2 px-1.5 sm:px-2 rounded-lg text-[11px] sm:text-xs font-medium transition-colors truncate min-w-0 min-h-[38px] ${
                  state.zone === z ? 'bg-[#8C3B4D] text-white' : 'text-[#5C504E] hover:text-[#1E1818]'
                }`}
              >
                {copy.jewelry.zones[z]}
              </button>
            ))}
          </div>
        </div>

        {/* 1-Click Metal Switcher */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.metalLabel}</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {JEWELRY_METALS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChange({ ...state, metal: m.id })}
                className={`flex items-center justify-center gap-2 rounded-xl border px-2.5 py-2.5 text-[11px] font-semibold transition-all min-h-[42px] min-w-0 ${
                  state.metal === m.id
                    ? 'border-[#8C3B4D] bg-[#8C3B4D]/8 text-[#1E1818]'
                    : 'border-[#E5DDDB] bg-white text-[#5C504E] hover:border-[#8C3B4D]/40'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                  style={{ background: `linear-gradient(135deg, ${m.highlight}, ${m.primary}, ${m.shadow})` }}
                />
                <span className="truncate">{copy.jewelry.metals[m.id]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Zone-Specific Options */}
        {state.zone === 'hand_wrist' && (
          <div className="space-y-4 pt-2 border-t border-[#E5DDDB]">
            <div className="rounded-xl bg-[#FAF8F7] border border-[#E5DDDB] px-3 py-2 flex items-center gap-2 text-[11px] text-[#5C504E]">
              <Sparkles className="w-3.5 h-3.5 text-[#8C3B4D] shrink-0" />
              <span>{copy.jewelry.handSyncNote}</span>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.ringFingerLabel}</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {RING_FINGERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onChange({ ...state, ringFinger: f })}
                    className={`rounded-lg px-2 py-2 text-xs font-medium border min-h-[38px] truncate ${
                      state.ringFinger === f
                        ? 'bg-[#1E1818] text-white border-[#1E1818]'
                        : 'bg-white text-[#5C504E] border-[#E5DDDB]'
                    }`}
                  >
                    {t.fingers[f]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.ringStyleLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {(['solitaire', 'pave_band', 'signet', 'pearl_bypass', 'double_stack'] as RingStyle[]).map((rs) => (
                  <button
                    key={rs}
                    type="button"
                    onClick={() => onChange({ ...state, ringStyle: rs })}
                    className={`rounded-xl px-3 py-2 text-xs font-medium border whitespace-nowrap min-h-[38px] ${
                      state.ringStyle === rs
                        ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                        : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    {copy.jewelry.ringStyles[rs]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#EFE8E6]">
              <label className="flex items-center justify-between text-xs font-semibold text-[#1E1818] cursor-pointer">
                <span>{copy.jewelry.braceletToggle}</span>
                <input
                  type="checkbox"
                  checked={state.showBracelet}
                  onChange={(e) => onChange({ ...state, showBracelet: e.target.checked })}
                  className="accent-[#8C3B4D] w-4 h-4"
                />
              </label>
              {state.showBracelet && (
                <div className="grid grid-cols-2 gap-1.5">
                  {(['tennis', 'oval_bangle', 'pearl_chain', 'minimal_cuff'] as BraceletStyle[]).map((bs) => (
                    <button
                      key={bs}
                      type="button"
                      onClick={() => onChange({ ...state, braceletStyle: bs })}
                      className={`rounded-xl px-2.5 py-2 text-xs font-medium border whitespace-nowrap min-h-[38px] ${
                        state.braceletStyle === bs
                          ? 'bg-[#1E1818] text-white border-[#1E1818]'
                          : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                      }`}
                    >
                      {copy.jewelry.braceletStyles[bs]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {state.zone === 'neck' && (
          <div className="space-y-4 pt-2 border-t border-[#E5DDDB]">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.necklaceLengthLabel}</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['choker_35', 'princess_45', 'matinee_55'] as NecklaceLength[]).map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => onChange({ ...state, necklaceLength: len })}
                    className={`rounded-xl px-2 py-2 text-[11px] font-medium border whitespace-nowrap min-h-[40px] ${
                      state.necklaceLength === len
                        ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                        : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    {copy.jewelry.lengths[len]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.pendantLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['solitaire_drop', 'medallion', 'baroque_pearl', 'bar_pendant'] as NecklacePendant[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChange({ ...state, necklacePendant: p })}
                    className={`rounded-xl px-2.5 py-2 text-xs font-medium border whitespace-nowrap min-h-[38px] ${
                      state.necklacePendant === p
                        ? 'bg-[#1E1818] text-white border-[#1E1818]'
                        : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    {copy.jewelry.pendants[p]}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between text-xs font-semibold text-[#1E1818] cursor-pointer">
              <span>{copy.jewelry.layeringToggle}</span>
              <input
                type="checkbox"
                checked={state.necklaceLayering}
                onChange={(e) => onChange({ ...state, necklaceLayering: e.target.checked })}
                className="accent-[#8C3B4D] w-4 h-4"
              />
            </label>
          </div>
        )}

        {state.zone === 'ear' && (
          <div className="space-y-4 pt-2 border-t border-[#E5DDDB]">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.earPrimaryLabel}</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['huggie_hoop', 'diamond_stud', 'sculpted_drop', 'pearl_crawler'] as EarringStyle[]).map((es) => (
                  <button
                    key={es}
                    type="button"
                    onClick={() => onChange({ ...state, earPrimary: es })}
                    className={`rounded-xl px-2.5 py-2 text-xs font-medium border whitespace-nowrap min-h-[38px] ${
                      state.earPrimary === es
                        ? 'bg-[#8C3B4D] text-white border-[#8C3B4D]'
                        : 'bg-[#FAF8F7] text-[#1E1818] border-[#E5DDDB]'
                    }`}
                  >
                    {copy.jewelry.earStyles[es]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center justify-between text-xs font-medium text-[#1E1818] cursor-pointer">
                <span>{copy.jewelry.secondPiercingToggle}</span>
                <input
                  type="checkbox"
                  checked={state.earSecondPiercing}
                  onChange={(e) => onChange({ ...state, earSecondPiercing: e.target.checked })}
                  className="accent-[#8C3B4D] w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between text-xs font-medium text-[#1E1818] cursor-pointer">
                <span>{copy.jewelry.helixCuffToggle}</span>
                <input
                  type="checkbox"
                  checked={state.earHelixCuff}
                  onChange={(e) => onChange({ ...state, earHelixCuff: e.target.checked })}
                  className="accent-[#8C3B4D] w-4 h-4"
                />
              </label>
            </div>
          </div>
        )}

        {/* Drag / Scale / Rotate & Scale Calibration */}
        <div className="space-y-3 pt-3 border-t border-[#E5DDDB]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#1E1818]">{copy.jewelry.placementTitle}</span>
            <button
              type="button"
              onClick={() =>
                onChange({ ...state, transform: { offsetX: 0, offsetY: 0, scale: 1, rotation: 0 } })
              }
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C3B4D] hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{copy.jewelry.resetPlacement}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between text-[#5C504E]">
                <span>{copy.jewelry.scaleLabel}</span>
                <span className="font-mono-num tabular-nums">{state.transform.scale.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.65}
                max={1.45}
                step={0.05}
                value={state.transform.scale}
                onChange={(e) =>
                  onChange({ ...state, transform: { ...state.transform, scale: Number(e.target.value) } })
                }
                className="w-full studio-range"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between text-[#5C504E]">
                <span>{copy.jewelry.rotateLabel}</span>
                <span className="font-mono-num tabular-nums">{state.transform.rotation}°</span>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                step={1}
                value={state.transform.rotation}
                onChange={(e) =>
                  onChange({ ...state, transform: { ...state.transform, rotation: Number(e.target.value) } })
                }
                className="w-full studio-range"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="text-[#5C504E]">{copy.jewelry.ringSizeLabel}</span>
              <select
                value={state.ringSizeEu}
                onChange={(e) => onChange({ ...state, ringSizeEu: e.target.value })}
                className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-2.5 py-2 text-xs font-mono-num text-[#1E1818]"
              >
                {['48', '50', '52', '54', '56', '58', '60'].map((sz) => (
                  <option key={sz} value={sz}>
                    EU {sz} · {(Number(sz) / Math.PI).toFixed(1)} mm
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[#5C504E]">{copy.jewelry.wristSizeLabel}</span>
              <input
                type="number"
                min={12}
                max={22}
                step={0.5}
                value={state.wristCm}
                onChange={(e) => onChange({ ...state, wristCm: Number(e.target.value) || 15.5 })}
                className="w-full rounded-xl border border-[#E5DDDB] bg-[#FAF8F7] px-2.5 py-2 text-xs font-mono-num text-[#1E1818]"
              />
            </label>
          </div>
        </div>
      </aside>
    </div>
  );
};
