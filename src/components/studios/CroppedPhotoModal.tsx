import React, { useRef, useState } from 'react';
import { RotateCcw, ShieldCheck, Upload, X, ZoomIn, ZoomOut } from 'lucide-react';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { CroppedZoneKey } from '../../types/studio';

interface CroppedPhotoModalProps {
  isOpen: boolean;
  zone: CroppedZoneKey;
  initialEyeGuide?: 'lenses' | 'sunglasses';
  existingDataUrl?: string;
  copy: BeautyCopy;
  onClose: () => void;
  onSavePhoto: (zone: CroppedZoneKey, dataUrl: string) => void;
}

export const CroppedPhotoModal: React.FC<CroppedPhotoModalProps> = ({
  isOpen,
  zone,
  initialEyeGuide = 'lenses',
  existingDataUrl,
  copy,
  onClose,
  onSavePhoto,
}) => {
  const [rawImage, setRawImage] = useState<string | null>(existingDataUrl || null);
  const [zoom, setZoom] = useState<number>(1);
  const [tilt, setTilt] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [eyeGuideMode, setEyeGuideMode] = useState<'lenses' | 'sunglasses'>(initialEyeGuide);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  if (!isOpen) return null;

  const resetAlignment = () => {
    setZoom(1);
    setTilt(0);
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawImage(reader.result);
        resetAlignment();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = () => {
    if (!rawImage) return;
    const img = new Image();
    img.onload = () => {
      // Exact 3:4 portrait resolution matching every Studio SVG viewBox (300x400 @ 2x)
      const targetW = 600;
      const targetH = 800;
      const previewW = previewBoxRef.current?.clientWidth || 300;
      const scaleRatio = targetW / previewW;

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#F3ECE6';
      ctx.fillRect(0, 0, targetW, targetH);

      const baseScale = Math.max(targetW / img.width, targetH / img.height);
      const drawScale = baseScale * zoom;
      ctx.save();
      ctx.translate(targetW / 2 + offsetX * scaleRatio, targetH / 2 + offsetY * scaleRatio);
      ctx.rotate((tilt * Math.PI) / 180);
      ctx.scale(drawScale, drawScale);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();

      const compressed = canvas.toDataURL('image/jpeg', 0.88);
      onSavePhoto(zone, compressed);
      onClose();
    };
    img.src = rawImage;
  };

  const renderZoneLandmarkGuide = () => {
    const haloStroke = 'rgba(255, 255, 255, 0.82)';
    const guideStroke = '#8C3B4D';
    const accentGold = '#C5A267';

    return (
      <svg
        viewBox="0 0 300 400"
        className="pointer-events-none absolute inset-0 z-10 w-full h-full"
        aria-hidden="true"
      >
        {/* Subtle safe-frame border */}
        <rect
          x="10"
          y="10"
          width="280"
          height="380"
          rx="16"
          fill="none"
          stroke={haloStroke}
          strokeWidth={1}
          strokeDasharray="4 4"
          opacity={0.65}
        />

        {zone === 'eyes' && eyeGuideMode === 'lenses' && (
          <g>
            {/* Eyebrow arch reference */}
            <path d="M 42 132 Q 145 92 256 122" fill="none" stroke={haloStroke} strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
            <path d="M 42 132 Q 145 92 256 122" fill="none" stroke={guideStroke} strokeWidth={1.6} strokeDasharray="5 4" strokeLinecap="round" />

            {/* Almond eye outline */}
            <path d="M 46 212 Q 150 132 254 212 Q 150 282 46 212 Z" fill="none" stroke={haloStroke} strokeWidth={3.4} />
            <path d="M 46 212 Q 150 132 254 212 Q 150 282 46 212 Z" fill="none" stroke={guideStroke} strokeWidth={1.5} strokeDasharray="5 4" />

            {/* Exact Iris & Pupil Target Ring matching EyeStudio (150, 202, r=28) */}
            <circle cx={150} cy={202} r={28} fill="rgba(140, 59, 77, 0.08)" stroke={haloStroke} strokeWidth={3.6} />
            <circle cx={150} cy={202} r={28} fill="none" stroke={guideStroke} strokeWidth={1.8} strokeDasharray="4 3" />
            <circle cx={150} cy={202} r={9} fill="none" stroke={accentGold} strokeWidth={1.6} />

            {/* Center Iris Crosshair */}
            <line x1={138} y1={202} x2={162} y2={202} stroke={haloStroke} strokeWidth={1.4} opacity={0.85} />
            <line x1={150} y1={190} x2={150} y2={214} stroke={haloStroke} strokeWidth={1.4} opacity={0.85} />
          </g>
        )}

        {zone === 'eyes' && eyeGuideMode === 'sunglasses' && (
          <g>
            {/* Dual Brow Arches */}
            <path d="M 52 148 Q 92 132 132 146" fill="none" stroke={haloStroke} strokeWidth={3} strokeLinecap="round" />
            <path d="M 52 148 Q 92 132 132 146" fill="none" stroke={guideStroke} strokeWidth={1.4} strokeDasharray="4 3" strokeLinecap="round" />
            <path d="M 168 146 Q 208 132 248 148" fill="none" stroke={haloStroke} strokeWidth={3} strokeLinecap="round" />
            <path d="M 168 146 Q 208 132 248 148" fill="none" stroke={guideStroke} strokeWidth={1.4} strokeDasharray="4 3" strokeLinecap="round" />

            {/* Left & Right Eye Center Targets matching EyeStudio (94,204) and (206,204) */}
            <circle cx={94} cy={204} r={13} fill="none" stroke={haloStroke} strokeWidth={2.8} />
            <circle cx={94} cy={204} r={13} fill="none" stroke={accentGold} strokeWidth={1.5} strokeDasharray="3 2" />
            <circle cx={206} cy={204} r={13} fill="none" stroke={haloStroke} strokeWidth={2.8} />
            <circle cx={206} cy={204} r={13} fill="none" stroke={accentGold} strokeWidth={1.5} strokeDasharray="3 2" />

            {/* Sunglasses Bridge & Rim Guide */}
            <path d="M 48 182 L 138 184 Q 134 228 96 232 Q 56 228 48 182 Z" fill="rgba(140, 59, 77, 0.06)" stroke={haloStroke} strokeWidth={3} />
            <path d="M 48 182 L 138 184 Q 134 228 96 232 Q 56 228 48 182 Z" fill="none" stroke={guideStroke} strokeWidth={1.5} strokeDasharray="5 4" />
            <path d="M 252 182 L 162 184 Q 166 228 204 232 Q 244 228 252 182 Z" fill="rgba(140, 59, 77, 0.06)" stroke={haloStroke} strokeWidth={3} />
            <path d="M 252 182 L 162 184 Q 166 228 204 232 Q 244 228 252 182 Z" fill="none" stroke={guideStroke} strokeWidth={1.5} strokeDasharray="5 4" />
            <path d="M 137 188 Q 150 184 163 188" fill="none" stroke={guideStroke} strokeWidth={2} />
            <line x1={150} y1={170} x2={150} y2={236} stroke={haloStroke} strokeWidth={1.2} strokeDasharray="3 3" />
          </g>
        )}

        {zone === 'lips' && (
          <g>
            {/* Philtrum & Cupid's Bow Center Axis */}
            <line x1={150} y1={134} x2={150} y2={278} stroke={haloStroke} strokeWidth={1.4} strokeDasharray="3 3" />
            <path d="M 134 114 Q 150 124 166 114" fill="none" stroke={haloStroke} strokeWidth={2.6} opacity={0.75} />

            {/* Exact Upper & Lower Lip Guide matching LipsStudio */}
            <path
              d="M 66 202 C 95 180 124 172 150 182 C 176 172 205 180 234 202 C 220 242 186 254 150 254 C 114 254 80 242 66 202 Z"
              fill="rgba(140, 59, 77, 0.07)"
              stroke={haloStroke}
              strokeWidth={3.6}
            />
            <path
              d="M 66 202 C 95 180 124 172 150 182 C 176 172 205 180 234 202 C 220 242 186 254 150 254 C 114 254 80 242 66 202 Z"
              fill="none"
              stroke={guideStroke}
              strokeWidth={1.7}
              strokeDasharray="5 4"
            />
            {/* Lip Parting Line */}
            <path d="M 68 202 Q 150 212 232 202" fill="none" stroke={haloStroke} strokeWidth={2.6} />
            <path d="M 68 202 Q 150 212 232 202" fill="none" stroke={accentGold} strokeWidth={1.4} strokeDasharray="4 3" />
            <circle cx={66} cy={202} r={3.2} fill={accentGold} />
            <circle cx={234} cy={202} r={3.2} fill={accentGold} />
          </g>
        )}

        {zone === 'hair' && (
          <g>
            {/* Crown & Back/Side Hair Fall Outline matching HairStudio */}
            <path
              d="M 68 48 C 72 18 228 18 232 48 L 246 376 M 68 48 L 54 376"
              fill="none"
              stroke={haloStroke}
              strokeWidth={3.6}
              strokeLinecap="round"
            />
            <path
              d="M 68 48 C 72 18 228 18 232 48 L 246 376 M 68 48 L 54 376"
              fill="none"
              stroke={guideStroke}
              strokeWidth={1.7}
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
            {/* Root Zone Guide Line */}
            <line x1={54} y1={118} x2={246} y2={118} stroke={haloStroke} strokeWidth={2} strokeDasharray="4 4" />
            <line x1={54} y1={118} x2={246} y2={118} stroke={accentGold} strokeWidth={1.2} strokeDasharray="4 4" />
            {/* Balayage / Mid-Length Blend Guide Line */}
            <line x1={52} y1={206} x2={248} y2={206} stroke={haloStroke} strokeWidth={2} strokeDasharray="4 4" />
            <line x1={52} y1={206} x2={248} y2={206} stroke={guideStroke} strokeWidth={1.2} strokeDasharray="4 4" />
            {/* Center Parting Vertical Axis */}
            <line x1={150} y1={26} x2={150} y2={376} stroke={haloStroke} strokeWidth={1.2} strokeDasharray="3 4" opacity={0.75} />
          </g>
        )}

        {zone === 'neck' && (
          <g>
            {/* Neck & Collarbone Contour matching JewelryStudio */}
            <path
              d="M 102 6 L 104 95 C 104 135 72 162 18 190 M 198 6 L 196 95 C 196 135 228 162 282 190"
              fill="none"
              stroke={haloStroke}
              strokeWidth={3.4}
              strokeLinecap="round"
            />
            <path
              d="M 102 6 L 104 95 C 104 135 72 162 18 190 M 198 6 L 196 95 C 196 135 228 162 282 190"
              fill="none"
              stroke={guideStroke}
              strokeWidth={1.6}
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            {/* Collarbone Arch Guides */}
            <path d="M 52 208 Q 108 194 142 206" fill="none" stroke={haloStroke} strokeWidth={2.4} opacity={0.85} />
            <path d="M 248 208 Q 192 194 158 206" fill="none" stroke={haloStroke} strokeWidth={2.4} opacity={0.85} />
            {/* Necklace Drop Curves (35cm / 45cm / 55cm) */}
            <path d="M 86 114 Q 150 168 214 114" fill="none" stroke={accentGold} strokeWidth={1.5} strokeDasharray="3 3" />
            <path d="M 82 114 Q 150 220 218 114" fill="none" stroke={guideStroke} strokeWidth={1.8} strokeDasharray="5 4" />
            <path d="M 82 114 Q 150 272 218 114" fill="none" stroke={accentGold} strokeWidth={1.4} strokeDasharray="3 4" />
            <line x1={150} y1={108} x2={150} y2={288} stroke={haloStroke} strokeWidth={1.2} strokeDasharray="3 3" />
          </g>
        )}

        {zone === 'ear' && (
          <g>
            {/* Outer Ear Contour matching JewelryStudio */}
            <path
              d="M 122 146 C 122 104 176 92 192 132 C 204 162 192 204 176 232 C 166 250 156 276 136 274 C 118 272 114 252 118 232"
              fill="rgba(140, 59, 77, 0.06)"
              stroke={haloStroke}
              strokeWidth={3.6}
              strokeLinecap="round"
            />
            <path
              d="M 122 146 C 122 104 176 92 192 132 C 204 162 192 204 176 232 C 166 250 156 276 136 274 C 118 272 114 252 118 232"
              fill="none"
              stroke={guideStroke}
              strokeWidth={1.7}
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            {/* Primary Lobe Piercing Target (136, 266) */}
            <circle cx={136} cy={266} r={9} fill="none" stroke={haloStroke} strokeWidth={2.6} />
            <circle cx={136} cy={266} r={9} fill="none" stroke={guideStroke} strokeWidth={1.6} />
            <circle cx={136} cy={266} r={2.6} fill={accentGold} />
            {/* 2nd Lobe & Helix Cuff Targets */}
            <circle cx={154} cy={248} r={5} fill="none" stroke={accentGold} strokeWidth={1.4} strokeDasharray="2 2" />
            <circle cx={184} cy={152} r={6} fill="none" stroke={accentGold} strokeWidth={1.4} strokeDasharray="2 2" />
          </g>
        )}
      </svg>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[94vh] overflow-y-auto studio-scroll rounded-t-3xl sm:rounded-3xl bg-white border border-[#E5DDDB] shadow-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-[#1E1818]">{copy.croppedModal.zoneTitles[zone]}</h2>
            <p className="text-xs text-[#6B5E5B] mt-1">{copy.croppedModal.zoneTips[zone]}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.croppedModal.cancel}
            className="p-2 rounded-xl text-[#6B5E5B] hover:bg-[#FAF8F7] min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Privacy Promise Strip */}
        <div className="rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-3.5 py-2.5 flex items-start gap-2.5 text-xs">
          <ShieldCheck className="w-4 h-4 text-[#8C3B4D] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#1E1818]">{copy.croppedModal.privacyHeadline}</div>
            <div className="text-[#5C504E] mt-0.5 leading-relaxed">{copy.croppedModal.privacyBody}</div>
          </div>
        </div>

        {/* Eye Guide Mode Switcher (Lenses vs Sunglasses) */}
        {zone === 'eyes' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FAF8F7] border border-[#E5DDDB]">
            <button
              type="button"
              onClick={() => setEyeGuideMode('lenses')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                eyeGuideMode === 'lenses' ? 'bg-[#8C3B4D] text-white' : 'text-[#5C504E]'
              }`}
            >
              {copy.croppedModal.eyeGuideLenses}
            </button>
            <button
              type="button"
              onClick={() => setEyeGuideMode('sunglasses')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                eyeGuideMode === 'sunglasses' ? 'bg-[#8C3B4D] text-white' : 'text-[#5C504E]'
              }`}
            >
              {copy.croppedModal.eyeGuideSunglasses}
            </button>
          </div>
        )}

        {/* Interactive 3:4 Portrait Crop Preview with Studio Landmark Guide */}
        <div
          ref={previewBoxRef}
          onPointerDown={(e) => {
            if (!rawImage) return;
            dragOriginRef.current = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
          }}
          onPointerMove={(e) => {
            if (!dragOriginRef.current) return;
            const dx = e.clientX - dragOriginRef.current.x;
            const dy = e.clientY - dragOriginRef.current.y;
            setOffsetX(Math.max(-220, Math.min(220, dragOriginRef.current.ox + dx)));
            setOffsetY(Math.max(-220, Math.min(220, dragOriginRef.current.oy + dy)));
          }}
          onPointerUp={() => {
            dragOriginRef.current = null;
          }}
          onPointerLeave={() => {
            dragOriginRef.current = null;
          }}
          className="relative max-w-[300px] sm:max-w-[320px] mx-auto aspect-[3/4] w-full rounded-2xl border border-[#E5DDDB] bg-[#F3ECE6] overflow-hidden flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing"
        >
          {rawImage ? (
            <img
              src={rawImage}
              alt={copy.croppedModal.zoneTitles[zone]}
              referrerPolicy="no-referrer"
              draggable={false}
              className="w-full h-full object-cover pointer-events-none"
              style={{
                transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom}) rotate(${tilt}deg)`,
                transformOrigin: 'center center',
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative z-20 flex flex-col items-center gap-2 text-xs text-[#6B5E5B] p-6 hover:text-[#8C3B4D] transition-colors bg-white/80 backdrop-blur-sm rounded-2xl border border-[#E5DDDB]"
            >
              <Upload className="w-6 h-6 text-[#8C3B4D]" />
              <span className="font-semibold text-[#1E1818]">{copy.croppedModal.choosePhoto}</span>
            </button>
          )}

          {/* Landmark Reference Overlay (المعلم) */}
          {renderZoneLandmarkGuide()}
        </div>

        <p className="text-[11px] text-center text-[#5C504E] leading-relaxed">
          {copy.croppedModal.guideHint}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {rawImage && (
          <div className="space-y-3 rounded-2xl border border-[#EFE8E6] bg-[#FAF8F7] p-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1.5">
                <div className="flex items-center justify-between text-[#5C504E]">
                  <span className="font-medium">{copy.croppedModal.zoomLabel}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.08).toFixed(2))))}
                      aria-label="Zoom out"
                      className="p-1 rounded-lg border border-[#E5DDDB] bg-white hover:border-[#8C3B4D]"
                    >
                      <ZoomOut className="w-3 h-3 text-[#1E1818]" />
                    </button>
                    <span className="font-mono-num tabular-nums min-w-[42px] text-center font-semibold text-[#1E1818]">
                      {zoom.toFixed(2)}x
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.08).toFixed(2))))}
                      aria-label="Zoom in"
                      className="p-1 rounded-lg border border-[#E5DDDB] bg-white hover:border-[#8C3B4D]"
                    >
                      <ZoomIn className="w-3 h-3 text-[#1E1818]" />
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={2.6}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full studio-range"
                />
              </label>

              <label className="space-y-1.5">
                <div className="flex items-center justify-between text-[#5C504E]">
                  <span className="font-medium">{copy.croppedModal.rotateLabel}</span>
                  <span className="font-mono-num tabular-nums font-semibold text-[#1E1818]">{tilt}°</span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={30}
                  step={1}
                  value={tilt}
                  onChange={(e) => setTilt(Number(e.target.value))}
                  className="w-full studio-range"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetAlignment}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8C3B4D] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{copy.croppedModal.resetAlign}</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DFD5D2] bg-[#FAF8F7] px-4 py-2.5 text-xs font-semibold text-[#1E1818] hover:border-[#8C3B4D] min-h-[42px] whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-[#8C3B4D]" />
            <span>{copy.croppedModal.choosePhoto}</span>
          </button>

          <button
            type="button"
            disabled={!rawImage}
            onClick={handleConfirm}
            className="rounded-xl bg-[#8C3B4D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#732E3E] disabled:opacity-45 min-h-[42px] whitespace-nowrap"
          >
            {copy.croppedModal.saveCropped}
          </button>
        </div>
      </div>
    </div>
  );
};
