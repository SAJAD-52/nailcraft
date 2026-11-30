import React, { useRef, useState } from 'react';
import { ShieldCheck, Upload, X } from 'lucide-react';
import { BeautyCopy } from '../../i18n/beautyTranslations';
import { CroppedZoneKey } from '../../types/studio';

interface CroppedPhotoModalProps {
  isOpen: boolean;
  zone: CroppedZoneKey;
  existingDataUrl?: string;
  copy: BeautyCopy;
  onClose: () => void;
  onSavePhoto: (zone: CroppedZoneKey, dataUrl: string) => void;
}

export const CroppedPhotoModal: React.FC<CroppedPhotoModalProps> = ({
  isOpen,
  zone,
  existingDataUrl,
  copy,
  onClose,
  onSavePhoto,
}) => {
  const [rawImage, setRawImage] = useState<string | null>(existingDataUrl || null);
  const [zoom, setZoom] = useState<number>(1.05);
  const [tilt, setTilt] = useState<number>(0);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawImage(reader.result);
        setZoom(1.05);
        setTilt(0);
        setOffsetX(0);
        setOffsetY(0);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirm = () => {
    if (!rawImage) return;
    const img = new Image();
    img.onload = () => {
      const targetW = 680;
      const targetH = 560;
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#F5EFEA';
      ctx.fillRect(0, 0, targetW, targetH);

      const baseScale = Math.max(targetW / img.width, targetH / img.height);
      const drawScale = baseScale * zoom;
      ctx.save();
      ctx.translate(targetW / 2 + offsetX * 2, targetH / 2 + offsetY * 2);
      ctx.rotate((tilt * Math.PI) / 180);
      ctx.scale(drawScale, drawScale);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();

      const compressed = canvas.toDataURL('image/jpeg', 0.86);
      onSavePhoto(zone, compressed);
      onClose();
    };
    img.src = rawImage;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto studio-scroll rounded-t-3xl sm:rounded-3xl bg-white border border-[#E5DDDB] shadow-2xl p-6 space-y-4">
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

        {/* Interactive Crop Preview Frame */}
        <div
          onPointerDown={(e) => {
            if (!rawImage) return;
            dragOriginRef.current = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
          }}
          onPointerMove={(e) => {
            if (!dragOriginRef.current) return;
            const dx = e.clientX - dragOriginRef.current.x;
            const dy = e.clientY - dragOriginRef.current.y;
            setOffsetX(Math.max(-140, Math.min(140, dragOriginRef.current.ox + dx)));
            setOffsetY(Math.max(-140, Math.min(140, dragOriginRef.current.oy + dy)));
          }}
          onPointerUp={() => {
            dragOriginRef.current = null;
          }}
          onPointerLeave={() => {
            dragOriginRef.current = null;
          }}
          className="relative aspect-[68/56] w-full rounded-2xl border border-[#E5DDDB] bg-[#FAF8F7] overflow-hidden flex items-center justify-center select-none touch-none"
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
              }}
            />
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-2 text-xs text-[#6B5E5B] p-6 hover:text-[#8C3B4D] transition-colors"
            >
              <Upload className="w-6 h-6 text-[#8C3B4D]" />
              <span className="font-semibold text-[#1E1818]">{copy.croppedModal.choosePhoto}</span>
            </button>
          )}
          {/* Hairline Framing Guide */}
          <div className="pointer-events-none absolute inset-4 rounded-xl border border-dashed border-white/60" />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {rawImage && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between text-[#5C504E]">
                <span>{copy.croppedModal.zoomLabel}</span>
                <span className="font-mono-num tabular-nums">{zoom.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.75}
                max={2.4}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full studio-range"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between text-[#5C504E]">
                <span>{copy.croppedModal.rotateLabel}</span>
                <span className="font-mono-num tabular-nums">{tilt}°</span>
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
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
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
