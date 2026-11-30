import handLightImg from '../assets/images/hand_light_studio_1795626181021-800.webp';
import handDeepImg from '../assets/images/hand_deep_studio_1795626180019-800.webp';
import footLightImg from '../assets/images/foot_light_studio_1795626181635-800.webp';
import footDeepImg from '../assets/images/foot_deep_studio_1795626181704-800.webp';
import { FingerId, NailAnchor, PhotoTransform, ToeId } from '../types/studio';

export const DEFAULT_PHOTO_TRANSFORM: PhotoTransform = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
};

export const STUDIO_HAND_ANCHORS_LIGHT: Record<FingerId, NailAnchor> = {
  thumb: { x: 69, y: 193, width: 17, baseHeight: 22, angle: -14 },
  index: { x: 117, y: 94, width: 17.5, baseHeight: 20, angle: -2.5 },
  middle: { x: 153.5, y: 78, width: 18.5, baseHeight: 21, angle: 0 },
  ring: { x: 186.5, y: 98, width: 17.5, baseHeight: 20, angle: 2 },
  pinky: { x: 223.5, y: 140, width: 14.5, baseHeight: 17, angle: 4 },
};

export const STUDIO_HAND_ANCHORS_DEEP: Record<FingerId, NailAnchor> = {
  thumb: { x: 74, y: 195, width: 17, baseHeight: 22, angle: -14 },
  index: { x: 117, y: 102, width: 17.5, baseHeight: 20, angle: -1.5 },
  middle: { x: 150, y: 83, width: 18.5, baseHeight: 21, angle: 0 },
  ring: { x: 182, y: 102, width: 17.5, baseHeight: 20, angle: 1.5 },
  pinky: { x: 217, y: 144, width: 14.5, baseHeight: 17, angle: 6 },
};

export const STUDIO_FOOT_ANCHORS_LIGHT: Record<ToeId, NailAnchor> = {
  big: { x: 116, y: 98, width: 26, baseHeight: 20, angle: -3 },
  second: { x: 151, y: 96, width: 14, baseHeight: 12, angle: 2 },
  middle: { x: 174, y: 106, width: 12.5, baseHeight: 10.5, angle: 5 },
  fourth: { x: 194, y: 123, width: 11.5, baseHeight: 9.5, angle: 8 },
  pinky: { x: 212, y: 147, width: 9.5, baseHeight: 8, angle: 12 },
};

export const STUDIO_FOOT_ANCHORS_DEEP: Record<ToeId, NailAnchor> = {
  big: { x: 188, y: 92, width: 26, baseHeight: 20, angle: 3 },
  second: { x: 151, y: 87, width: 13.5, baseHeight: 11.5, angle: -3 },
  middle: { x: 127, y: 98, width: 12.5, baseHeight: 10.5, angle: -7 },
  fourth: { x: 107, y: 115, width: 11, baseHeight: 9.5, angle: -10 },
  pinky: { x: 91, y: 142, width: 9.5, baseHeight: 8, angle: -14 },
};

export function cloneHandTemplateAnchors(): Record<string, NailAnchor> {
  return Object.fromEntries(
    Object.entries(STUDIO_HAND_ANCHORS_LIGHT).map(([k, v]) => [k, { ...v }])
  );
}

export function cloneFootTemplateAnchors(): Record<string, NailAnchor> {
  return Object.fromEntries(
    Object.entries(STUDIO_FOOT_ANCHORS_LIGHT).map(([k, v]) => [k, { ...v }])
  );
}

const SKIN_FILTER_MAP: Record<string, { variant: 'light' | 'deep'; filter: string }> = {
  porcelain: { variant: 'light', filter: 'brightness(1.04) saturate(0.86) contrast(0.98)' },
  ivory: { variant: 'light', filter: 'brightness(1.0) saturate(1.0) contrast(1.0)' },
  honey: { variant: 'light', filter: 'brightness(0.93) saturate(1.16) sepia(0.14) contrast(1.02)' },
  caramel: { variant: 'deep', filter: 'brightness(1.07) saturate(1.02) contrast(0.97)' },
  chestnut: { variant: 'deep', filter: 'brightness(0.96) saturate(1.04) contrast(1.03)' },
  espresso: { variant: 'deep', filter: 'brightness(0.77) saturate(0.96) contrast(1.10)' },
};

export function getStudioHandPreset(skinToneId: string): {
  src: string;
  filter: string;
  anchors: Record<FingerId, NailAnchor>;
} {
  const conf = SKIN_FILTER_MAP[skinToneId] || SKIN_FILTER_MAP.ivory;
  return {
    src: conf.variant === 'deep' ? handDeepImg : handLightImg,
    filter: conf.filter,
    anchors: conf.variant === 'deep' ? STUDIO_HAND_ANCHORS_DEEP : STUDIO_HAND_ANCHORS_LIGHT,
  };
}

export function getStudioFootPreset(skinToneId: string): {
  src: string;
  filter: string;
  anchors: Record<ToeId, NailAnchor>;
} {
  const conf = SKIN_FILTER_MAP[skinToneId] || SKIN_FILTER_MAP.ivory;
  return {
    src: conf.variant === 'deep' ? footDeepImg : footLightImg,
    filter: conf.filter,
    anchors: conf.variant === 'deep' ? STUDIO_FOOT_ANCHORS_DEEP : STUDIO_FOOT_ANCHORS_LIGHT,
  };
}

const SAFE_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

export function isSafeImageDataUrl(val: unknown): val is string {
  return typeof val === 'string' && val.length <= 1_800_000 && SAFE_DATA_URL_RE.test(val);
}

export async function compressAndValidatePhoto(file: File): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
  if (!file.type || !allowedTypes.some((t) => file.type.toLowerCase().includes(t.split('/')[1]))) {
    throw new Error('Please upload a JPG, PNG, or WEBP photo.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Photo must be smaller than 12 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const maxW = 900;
    const maxH = 1200;
    let targetW = img.naturalWidth || 900;
    let targetH = img.naturalHeight || 1200;
    const ratio = Math.min(maxW / targetW, maxH / targetH, 1);
    targetW = Math.max(1, Math.round(targetW * ratio));
    targetH = Math.max(1, Math.round(targetH * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');

    ctx.fillStyle = '#F4EFEA';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    if (dataUrl.length > 900_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.68);
    }
    if (!isSafeImageDataUrl(dataUrl)) {
      throw new Error('Unsupported image format.');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
