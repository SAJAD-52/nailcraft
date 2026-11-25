import * as THREE from 'three';
import { NailDesign, SkinTone } from '../../types/studio';

export interface SkinMaterialBundle {
  skinMaterial: THREE.MeshPhysicalMaterial;
  cuticleMaterial: THREE.MeshPhysicalMaterial;
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  updateSkinTone: (tone: SkinTone) => void;
  dispose: () => void;
}

export interface NailMaterialBundle {
  material: THREE.MeshPhysicalMaterial;
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  updateDesign: (design: NailDesign, isSelected: boolean) => void;
  dispose: () => void;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 235, g: 195, b: 175 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbStr(rgb: { r: number; g: number; b: number }, alpha = 1): string {
  return `rgba(${Math.round(rgb.r)}, ${Math.round(rgb.g)}, ${Math.round(rgb.b)}, ${alpha})`;
}

function mixRgb(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number },
  t: number
): { r: number; g: number; b: number } {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

function pseudoRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function paintSkinTextures(
  tone: SkinTone,
  albedoCanvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement,
  roughCanvas: HTMLCanvasElement
) {
  const w = albedoCanvas.width;
  const h = albedoCanvas.height;

  const baseRgb = hexToRgb(tone.base);
  const shadowRgb = hexToRgb(tone.shadow);
  const hiRgb = hexToRgb(tone.highlight);
  const creaseRgb = hexToRgb(tone.creases);
  const rosyRgb = mixRgb(baseRgb, { r: 215, g: 122, b: 118 }, 0.24);

  const aCtx = albedoCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  if (!aCtx || !bCtx || !rCtx) return;

  // 1. Albedo base with subtle anatomical longitudinal warmth
  const baseGrad = aCtx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, rgbStr(mixRgb(baseRgb, shadowRgb, 0.14)));
  baseGrad.addColorStop(0.55, rgbStr(baseRgb));
  baseGrad.addColorStop(0.86, rgbStr(mixRgb(baseRgb, rosyRgb, 0.42)));
  baseGrad.addColorStop(1, rgbStr(mixRgb(baseRgb, hiRgb, 0.35)));
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, w, h);

  // Micro-mottling (subdermal organic variation so skin isn't plastic)
  const rand = pseudoRand(4099);
  for (let i = 0; i < 420; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rad = 10 + rand() * 34;
    const g = aCtx.createRadialGradient(x, y, 0, x, y, rad);
    const tonePick = rand();
    const tint =
      tonePick < 0.35
        ? mixRgb(baseRgb, rosyRgb, 0.32)
        : tonePick < 0.7
        ? mixRgb(baseRgb, hiRgb, 0.26)
        : mixRgb(baseRgb, shadowRgb, 0.2);
    g.addColorStop(0, rgbStr(tint, 0.085));
    g.addColorStop(1, rgbStr(tint, 0));
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Subtle dorsal knuckle & joint crease tone bands (along V bands ~0.34, 0.66)
  for (const bandV of [0.34, 0.66]) {
    const cy = bandV * h;
    const bandGrad = aCtx.createLinearGradient(0, cy - 18, 0, cy + 18);
    bandGrad.addColorStop(0, rgbStr(creaseRgb, 0));
    bandGrad.addColorStop(0.5, rgbStr(creaseRgb, 0.14));
    bandGrad.addColorStop(1, rgbStr(creaseRgb, 0));
    aCtx.fillStyle = bandGrad;
    aCtx.fillRect(0, cy - 18, w, 36);
  }

  // Fine dermal skin grain & micro-lines
  aCtx.strokeStyle = rgbStr(creaseRgb, 0.06);
  aCtx.lineWidth = 0.8;
  for (let i = 0; i < 260; i++) {
    const y = rand() * h;
    const x = rand() * w;
    const len = 8 + rand() * 26;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.quadraticCurveTo(x + len * 0.5, y + (rand() - 0.5) * 2.5, x + len, y + (rand() - 0.5) * 2);
    aCtx.stroke();
  }

  // 2. Bump Map (cellular skin micro-relief + gentle joint creases)
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Fine diamond skin lattice / pores
  for (let i = 0; i < 2400; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.7 + rand() * 1.5;
    const shade = rand() > 0.5 ? 144 : 112;
    bCtx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.25)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Subtle transverse knuckle crease grooves
  for (const bandV of [0.33, 0.35, 0.65, 0.67]) {
    const cy = bandV * h;
    bCtx.strokeStyle = 'rgba(72, 72, 72, 0.35)';
    bCtx.lineWidth = 1.6;
    bCtx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const yy = cy + Math.sin(x * 0.08 + bandV * 20) * 1.4;
      if (x === 0) bCtx.moveTo(x, yy);
      else bCtx.lineTo(x, yy);
    }
    bCtx.stroke();
  }

  // 3. Roughness Map (slightly smoother over joints & fingertips, slightly drier in creases)
  rCtx.fillStyle = '#8C8C8C'; // ~0.55 base roughness factor
  rCtx.fillRect(0, 0, w, h);
  for (let i = 0; i < 600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rad = 6 + rand() * 18;
    const val = Math.round(126 + rand() * 34);
    rCtx.fillStyle = `rgba(${val},${val},${val},0.16)`;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }
}

export function createSkinMaterialBundle(
  initialTone: SkinTone,
  maxAnisotropy: number
): SkinMaterialBundle {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;

  paintSkinTextures(initialTone, albedoCanvas, bumpCanvas, roughCanvas);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  const baseRgb = hexToRgb(initialTone.base);
  const sheenRgb = mixRgb(baseRgb, { r: 245, g: 168, b: 152 }, 0.45);

  const skinMaterial = new THREE.MeshPhysicalMaterial({
    map: albedoMap,
    bumpMap,
    bumpScale: 0.007,
    roughnessMap,
    roughness: 0.88, // Multiplied with ~0.55 roughnessMap => ~0.48-0.55 realistic skin roughness
    metalness: 0.0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.62,
    sheen: 0.45,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color(sheenRgb.r / 255, sheenRgb.g / 255, sheenRgb.b / 255),
    envMapIntensity: 0.48,
  });

  const cuticleRgb = mixRgb(baseRgb, { r: 205, g: 118, b: 118 }, 0.25);
  const cuticleMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(cuticleRgb.r / 255, cuticleRgb.g / 255, cuticleRgb.b / 255),
    bumpMap,
    bumpScale: 0.004,
    roughness: 0.48,
    metalness: 0.0,
    clearcoat: 0.14,
    clearcoatRoughness: 0.48,
    sheen: 0.42,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(sheenRgb.r / 255, sheenRgb.g / 255, sheenRgb.b / 255),
    envMapIntensity: 0.5,
  });

  const updateSkinTone = (tone: SkinTone) => {
    paintSkinTextures(tone, albedoCanvas, bumpCanvas, roughCanvas);
    albedoMap.needsUpdate = true;
    bumpMap.needsUpdate = true;
    roughnessMap.needsUpdate = true;

    const rgb = hexToRgb(tone.base);
    const sRgb = mixRgb(rgb, { r: 245, g: 168, b: 152 }, 0.45);
    const cRgb = mixRgb(rgb, { r: 205, g: 118, b: 118 }, 0.25);

    skinMaterial.sheenColor.setRGB(sRgb.r / 255, sRgb.g / 255, sRgb.b / 255);
    cuticleMaterial.color.setRGB(cRgb.r / 255, cRgb.g / 255, cRgb.b / 255);
    cuticleMaterial.sheenColor.setRGB(sRgb.r / 255, sRgb.g / 255, sRgb.b / 255);
  };

  const dispose = () => {
    albedoMap.dispose();
    bumpMap.dispose();
    roughnessMap.dispose();
    skinMaterial.dispose();
    cuticleMaterial.dispose();
  };

  return {
    skinMaterial,
    cuticleMaterial,
    albedoMap,
    bumpMap,
    roughnessMap,
    updateSkinTone,
    dispose,
  };
}

function paintNailTextures(
  design: NailDesign,
  colorCanvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement,
  roughCanvas: HTMLCanvasElement
) {
  const w = colorCanvas.width;
  const h = colorCanvas.height;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  if (!cCtx || !bCtx || !rCtx) return;

  const baseRgb = hexToRgb(design.color);
  const ombreRgb = hexToRgb(design.ombreColor);
  const frenchRgb = hexToRgb(design.frenchColor);

  // UV convention for nail plate:
  // v = 0 (bottom of canvas in canvas coords? Wait: CanvasTexture has flipY=true by default!)
  // With flipY=true: canvas y=0 maps to v=1 (FREE EDGE TIP), canvas y=h maps to v=0 (CUTICLE BASE).
  // So y=0 is TIP, y=h is CUTICLE.

  // 1. Base / Ombre Gradient
  if (design.ombreEnabled) {
    const ratio = Math.min(0.88, Math.max(0.12, design.ombreRatio / 100));
    const grad = cCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, rgbStr(ombreRgb));
    grad.addColorStop(ratio, rgbStr(baseRgb));
    grad.addColorStop(1, rgbStr(baseRgb));
    cCtx.fillStyle = grad;
  } else {
    cCtx.fillStyle = rgbStr(baseRgb);
  }
  cCtx.fillRect(0, 0, w, h);

  // 2. Subtle natural lunula & cuticle translucent warmth near bottom (y -> h)
  const lunulaGrad = cCtx.createRadialGradient(w * 0.5, h * 0.99, 4, w * 0.5, h * 0.99, w * 0.36);
  const isLightShade = (baseRgb.r + baseRgb.g + baseRgb.b) / 3 > 195;
  lunulaGrad.addColorStop(0, `rgba(255, 250, 248, ${isLightShade ? 0.32 : 0.08})`);
  lunulaGrad.addColorStop(0.65, `rgba(255, 248, 245, ${isLightShade ? 0.14 : 0.03})`);
  lunulaGrad.addColorStop(1, 'rgba(255, 248, 245, 0)');
  cCtx.fillStyle = lunulaGrad;
  cCtx.fillRect(0, h * 0.65, w, h * 0.35);

  // Subtle sidewall shading so curved C-edges sit naturally inside skin folds
  const sideGradL = cCtx.createLinearGradient(0, 0, w * 0.14, 0);
  sideGradL.addColorStop(0, 'rgba(24, 12, 12, 0.14)');
  sideGradL.addColorStop(1, 'rgba(24, 12, 12, 0)');
  cCtx.fillStyle = sideGradL;
  cCtx.fillRect(0, 0, w * 0.14, h);

  const sideGradR = cCtx.createLinearGradient(w, 0, w * 0.86, 0);
  sideGradR.addColorStop(0, 'rgba(24, 12, 12, 0.14)');
  sideGradR.addColorStop(1, 'rgba(24, 12, 12, 0)');
  cCtx.fillStyle = sideGradR;
  cCtx.fillRect(w * 0.86, 0, w * 0.14, h);

  // Cuticle micro-shadow at v=0 (y -> h)
  const cutGrad = cCtx.createLinearGradient(0, h, 0, h * 0.91);
  cutGrad.addColorStop(0, 'rgba(28, 12, 14, 0.16)');
  cutGrad.addColorStop(1, 'rgba(28, 12, 14, 0)');
  cCtx.fillStyle = cutGrad;
  cCtx.fillRect(0, h * 0.9, w, h * 0.1);

  // 3. French Tip Architecture (at y=0 .. tipBandY)
  const tipDepth = Math.min(0.46, Math.max(0.09, (design.frenchWidth / 100) * 0.88)) * h;
  cCtx.fillStyle = rgbStr(frenchRgb);
  cCtx.strokeStyle = rgbStr(frenchRgb);

  if (design.frenchStyle === 'classic') {
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(w, 0);
    cCtx.lineTo(w, tipDepth * 1.18);
    cCtx.quadraticCurveTo(w * 0.5, tipDepth * 0.62, 0, tipDepth * 1.18);
    cCtx.closePath();
    cCtx.fill();
  } else if (design.frenchStyle === 'micro') {
    const microD = h * 0.125;
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(w, 0);
    cCtx.lineTo(w, microD * 1.15);
    cCtx.quadraticCurveTo(w * 0.5, microD * 0.68, 0, microD * 1.15);
    cCtx.closePath();
    cCtx.fill();
  } else if (design.frenchStyle === 'deep_v') {
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(w, 0);
    cCtx.lineTo(w, tipDepth * 1.38);
    cCtx.lineTo(w * 0.5, tipDepth * 0.36);
    cCtx.lineTo(0, tipDepth * 1.38);
    cCtx.closePath();
    cCtx.fill();
  } else if (design.frenchStyle === 'double') {
    const microD = h * 0.13;
    cCtx.beginPath();
    cCtx.moveTo(0, 0);
    cCtx.lineTo(w, 0);
    cCtx.lineTo(w, microD * 1.15);
    cCtx.quadraticCurveTo(w * 0.5, microD * 0.68, 0, microD * 1.15);
    cCtx.closePath();
    cCtx.fill();

    cCtx.lineWidth = Math.max(8, h * 0.025);
    cCtx.beginPath();
    cCtx.moveTo(-4, tipDepth * 1.18);
    cCtx.quadraticCurveTo(w * 0.5, tipDepth * 0.65, w + 4, tipDepth * 1.18);
    cCtx.stroke();
  }

  // 4. Bump & Roughness base
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  // Base roughness map
  const baseRoughVal = design.finish === 'matte' ? 205 : 28;
  rCtx.fillStyle = `rgb(${baseRoughVal},${baseRoughVal},${baseRoughVal})`;
  rCtx.fillRect(0, 0, w, h);

  // 5. Glitter micro-flakes (color + sparkle bump + low-roughness specular dots)
  if (design.finish === 'glitter') {
    const count = Math.round(70 + (design.glitterDensity / 100) * 380);
    const rand = pseudoRand(7919);

    for (let i = 0; i < count; i++) {
      const gx = rand() * w;
      const gy = rand() * h;
      const radius = 1.6 + rand() * 4.2;
      const isWarm = rand() > 0.45;
      const alpha = 0.52 + rand() * 0.45;

      cCtx.save();
      cCtx.translate(gx, gy);
      cCtx.rotate(rand() * Math.PI);
      cCtx.fillStyle = isWarm
        ? `rgba(255, 246, 224, ${alpha})`
        : `rgba(255, 255, 255, ${alpha})`;
      // Hex / diamond flake
      cCtx.beginPath();
      const sides = 6;
      for (let s = 0; s < sides; s++) {
        const ang = (s / sides) * Math.PI * 2;
        const px = Math.cos(ang) * radius;
        const py = Math.sin(ang) * radius;
        if (s === 0) cCtx.moveTo(px, py);
        else cCtx.lineTo(px, py);
      }
      cCtx.closePath();
      cCtx.fill();
      cCtx.restore();

      // Bump height on flake so specular light dances on rotation
      const bVal = Math.round(170 + rand() * 80);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.beginPath();
      bCtx.arc(gx, gy, radius * 0.9, 0, Math.PI * 2);
      bCtx.fill();

      // Ultra-shiny flake spot in roughness map
      rCtx.fillStyle = 'rgb(10,10,10)';
      rCtx.beginPath();
      rCtx.arc(gx, gy, radius, 0, Math.PI * 2);
      rCtx.fill();
    }
  }
}

export function createNailMaterialBundle(
  initialDesign: NailDesign,
  isSelected: boolean,
  maxAnisotropy: number
): NailMaterialBundle {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;

  paintNailTextures(initialDesign, colorCanvas, bumpCanvas, roughCanvas);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;

  const material = new THREE.MeshPhysicalMaterial({
    map: colorMap,
    bumpMap,
    bumpScale: 0.012,
    roughnessMap,
    roughness: 1.0,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.54,
    reflectivity: 0.95,
    envMapIntensity: 1.35,
  });

  const applyPbrFinish = (design: NailDesign, selected: boolean) => {
    const chromeNorm = Math.min(1, Math.max(0, design.chromeIntensity / 100));

    if (design.finish === 'matte') {
      material.metalness = 0.0;
      material.roughness = 0.96;
      material.clearcoat = 0.0;
      material.clearcoatRoughness = 0.9;
      material.sheen = 0.25;
      material.sheenRoughness = 0.85;
      material.iridescence = 0.0;
      material.bumpScale = 0.002;
      material.envMapIntensity = 0.42;
    } else if (design.finish === 'chrome') {
      material.metalness = 0.35 + chromeNorm * 0.58;
      material.roughness = 0.52 - chromeNorm * 0.35;
      material.clearcoat = 1.0;
      material.clearcoatRoughness = 0.03;
      material.sheen = 0.0;
      material.iridescence = 0.55 * chromeNorm;
      material.iridescenceIOR = 1.38;
      material.bumpScale = 0.003;
      material.envMapIntensity = 1.85;
    } else if (design.finish === 'glitter') {
      material.metalness = 0.22;
      material.roughness = 0.82;
      material.clearcoat = 1.0;
      material.clearcoatRoughness = 0.045;
      material.sheen = 0.0;
      material.iridescence = 0.22;
      material.iridescenceIOR = 1.45;
      material.bumpScale = 0.018;
      material.envMapIntensity = 1.5;
    } else {
      // glossy gel salon topcoat
      material.metalness = 0.02;
      material.roughness = 0.72;
      material.clearcoat = 1.0;
      material.clearcoatRoughness = 0.035;
      material.sheen = 0.0;
      material.iridescence = 0.0;
      material.bumpScale = 0.002;
      material.envMapIntensity = 1.4;
    }

    if (selected) {
      material.emissive.set('#8C3B4D');
      material.emissiveIntensity = 0.13;
    } else {
      material.emissive.set('#000000');
      material.emissiveIntensity = 0;
    }
  };

  applyPbrFinish(initialDesign, isSelected);

  const updateDesign = (design: NailDesign, selected: boolean) => {
    paintNailTextures(design, colorCanvas, bumpCanvas, roughCanvas);
    colorMap.needsUpdate = true;
    bumpMap.needsUpdate = true;
    roughnessMap.needsUpdate = true;
    applyPbrFinish(design, selected);
  };

  const dispose = () => {
    colorMap.dispose();
    bumpMap.dispose();
    roughnessMap.dispose();
    material.dispose();
  };

  return {
    material,
    colorMap,
    bumpMap,
    roughnessMap,
    updateDesign,
    dispose,
  };
}

export function createStudioFloorAssets(maxAnisotropy: number) {
  // Soft bouclé / linen salon pillow texture
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 256;
  texCanvas.height = 256;
  const ctx = texCanvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F3ECE8';
    ctx.fillRect(0, 0, 256, 256);
    const rand = pseudoRand(131);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(220,208,202,0.28)' : 'rgba(255,252,250,0.22)';
      ctx.fillRect(0, y, 256, 1.5);
    }
    for (let x = 0; x < 256; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(216,204,198,0.25)' : 'rgba(255,252,250,0.18)';
      ctx.fillRect(x, 0, 1.5, 256);
    }
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = `rgba(190,175,168,${0.04 + rand() * 0.05})`;
      ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
    }
  }

  const cushionTex = new THREE.CanvasTexture(texCanvas);
  cushionTex.colorSpace = THREE.SRGBColorSpace;
  cushionTex.wrapS = THREE.RepeatWrapping;
  cushionTex.wrapT = THREE.RepeatWrapping;
  cushionTex.repeat.set(4, 3);
  cushionTex.anisotropy = maxAnisotropy;

  const cushionMaterial = new THREE.MeshStandardMaterial({
    map: cushionTex,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });

  // Soft radial shadow grounding disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const g = sCtx.createRadialGradient(128, 128, 12, 128, 128, 126);
    g.addColorStop(0, 'rgba(42, 26, 24, 0.24)');
    g.addColorStop(0.55, 'rgba(42, 26, 24, 0.09)');
    g.addColorStop(1, 'rgba(42, 26, 24, 0)');
    sCtx.fillStyle = g;
    sCtx.fillRect(0, 0, 256, 256);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  shadowTex.colorSpace = THREE.SRGBColorSpace;

  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });

  return {
    cushionMaterial,
    shadowMaterial,
    dispose: () => {
      cushionTex.dispose();
      shadowTex.dispose();
      cushionMaterial.dispose();
      shadowMaterial.dispose();
    },
  };
}
