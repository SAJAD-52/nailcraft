import * as THREE from 'three';
import { FingerId, NailLength, NailShape, ToeId } from '../../types/studio';

export const LENGTH_SCALE: Record<NailLength, number> = {
  short: 0.78,
  medium: 1.0,
  long: 1.28,
  xl: 1.56,
};

interface LoftStation {
  center: THREE.Vector3;
  rx: number;
  ry: number;
  flatBottom?: number; // 0..1
  flatTop?: number; // 0..1
  dorsalRidge?: number; // subtle extensor tendon relief
  knuckleLump?: number; // subtle joint bulge on dorsal top
  nailBedDip?: number; // 0..1 recess for nail plate
  twist?: number; // radians around forward axis
  vCoord: number;
}

function createLoftedGeometry(stations: LoftStation[], radialSegs = 28): THREE.BufferGeometry {
  const nStations = stations.length;
  const ringVerts = radialSegs + 1;

  // Compute smooth parallel-ish tangents & frames
  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i < nStations; i++) {
    const prev = stations[Math.max(0, i - 1)].center;
    const next = stations[Math.min(nStations - 1, i + 1)].center;
    const t = next.clone().sub(prev);
    if (t.lengthSq() < 1e-8) t.set(0, 0, -1);
    else t.normalize();
    tangents.push(t);
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const worldUp = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < nStations; i++) {
    const st = stations[i];
    const fwd = tangents[i];
    // Right vector orthogonal to forward & worldUp
    const right = new THREE.Vector3().crossVectors(fwd, worldUp);
    if (right.lengthSq() < 1e-5) {
      right.set(1, 0, 0);
    } else {
      right.normalize();
    }
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();

    // Apply optional axial twist (e.g. thumb pronation)
    if (st.twist) {
      const q = new THREE.Quaternion().setFromAxisAngle(fwd, st.twist);
      right.applyQuaternion(q);
      up.applyQuaternion(q);
    }

    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Base ellipse coords: x along right, y along up
      let lx = cosT * st.rx;
      let ly = sinT * st.ry;

      // Flatten palmar/plantar underside for natural pad contact
      if (st.flatBottom && sinT < 0) {
        const flatten = 1 - st.flatBottom * Math.pow(-sinT, 1.4) * 0.42;
        ly *= flatten;
        // Slightly widen lateral pad when flattened
        lx *= 1 + st.flatBottom * Math.pow(-sinT, 2) * 0.06;
      }

      // Flatten dorsal top gently (e.g., palm back or instep)
      if (st.flatTop && sinT > 0) {
        ly *= 1 - st.flatTop * Math.pow(sinT, 1.5) * 0.28;
      }

      // Extensor tendon ridges on dorsal hand/foot
      if (st.dorsalRidge && sinT > 0.25) {
        const ridge = Math.cos(cosT * Math.PI * 3.8) * st.dorsalRidge * Math.pow(sinT, 2);
        ly += ridge;
      }

      // Subtle dorsal knuckle swell
      if (st.knuckleLump && sinT > 0.15) {
        ly += st.knuckleLump * Math.pow(sinT, 1.8) * st.ry;
      }

      // Anatomical recessed nail bed with raised lateral nail folds
      if (st.nailBedDip && sinT > 0.2) {
        const centerBand = Math.exp(-Math.pow(cosT / 0.56, 2));
        const foldRidge = Math.exp(-Math.pow((Math.abs(cosT) - 0.68) / 0.16, 2));
        ly -= st.nailBedDip * centerBand * st.ry * 0.22;
        ly += st.nailBedDip * foldRidge * st.ry * 0.06;
      }

      const p = st.center
        .clone()
        .addScaledVector(right, lx)
        .addScaledVector(up, ly);

      positions.push(p.x, p.y, p.z);
      uvs.push(u, st.vCoord);
    }
  }

  for (let i = 0; i < nStations - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * ringVerts + j;
      const b = (i + 1) * ringVerts + j;
      const c = (i + 1) * ringVerts + (j + 1);
      const d = i * ringVerts + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Cap start & end seamlessly
  const startCenterIdx = positions.length / 3;
  const s0 = stations[0];
  positions.push(s0.center.x, s0.center.y, s0.center.z);
  uvs.push(0.5, s0.vCoord);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(startCenterIdx, j + 1, j);
  }

  const endCenterIdx = positions.length / 3;
  const sEnd = stations[nStations - 1];
  const baseRow = (nStations - 1) * ringVerts;
  positions.push(sEnd.center.x, sEnd.center.y, sEnd.center.z);
  uvs.push(0.5, sEnd.vCoord);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(endCenterIdx, baseRow + j, baseRow + j + 1);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Computes half-width outline profile of a nail plate at normalized axial coordinate v (0 = cuticle, 1 = tip)
 */
function nailHalfWidthAt(v: number, shape: NailShape, baseHalfW: number): number {
  // Subtle tuck at cuticle (v near 0)
  const cuticleEase = v < 0.14 ? 0.84 + 0.16 * Math.sin((v / 0.14) * (Math.PI / 2)) : 1.0;

  // Bed region (v <= 0.56) stays smoothly aligned with nail folds
  if (v <= 0.56) {
    return baseHalfW * cuticleEase;
  }

  // Free-edge region (t in 0..1 from nail hyponychium to tip)
  const t = (v - 0.56) / 0.44;

  switch (shape) {
    case 'square': {
      const corner = t > 0.94 ? Math.sqrt(Math.max(0.02, 1 - Math.pow((t - 0.94) / 0.06, 2))) : 1.0;
      return baseHalfW * (0.98 - t * 0.02) * (0.18 + 0.82 * corner);
    }
    case 'squoval': {
      const round = t > 0.78 ? Math.sqrt(Math.max(0.01, 1 - Math.pow((t - 0.78) / 0.22, 2))) : 1.0;
      return baseHalfW * (0.98 - t * 0.05) * (0.12 + 0.88 * round);
    }
    case 'oval': {
      const arc = Math.sqrt(Math.max(0.008, 1 - Math.pow(t, 1.85)));
      return baseHalfW * arc;
    }
    case 'almond': {
      const taper = Math.pow(Math.max(0.006, 1 - Math.pow(t, 1.38)), 0.72);
      return baseHalfW * taper;
    }
    case 'coffin': {
      const tipRound = t > 0.94 ? Math.sqrt(Math.max(0.02, 1 - Math.pow((t - 0.94) / 0.06, 2))) : 1.0;
      const straightTaper = 1 - t * 0.52;
      return baseHalfW * straightTaper * (0.15 + 0.85 * tipRound);
    }
    case 'stiletto': {
      const acute = Math.pow(Math.max(0.002, 1 - t), 0.92);
      return baseHalfW * acute;
    }
    default:
      return baseHalfW * Math.sqrt(Math.max(0.01, 1 - Math.pow(t, 1.8)));
  }
}

/**
 * Parametric 3D curved nail plate with realistic transverse C-curve, sagittal apex,
 * cuticle pocket bevel, and free-edge thickness.
 * Local coordinates:
 * - Z: 0 at cuticle -> -totalLen at free-edge tip
 * - X: -halfW .. +halfW
 * - Y: curved dorsal arch (C-curve + apex)
 */
export function createNailPlateGeometry(
  shape: NailShape,
  length: NailLength,
  width: number,
  baseLength: number
): THREE.BufferGeometry {
  const segU = 22;
  const segV = 28;
  const baseHalfW = width * 0.5;
  const scale = LENGTH_SCALE[length];
  // Split into bed length (~0.56 of baseLength) + variable free edge
  const bedLen = baseLength * 0.64;
  const freeLen = baseLength * 0.44 * scale;
  const totalLen = bedLen + freeLen;

  const thickness = 0.026;
  const cCurveAmp = width * 0.19; // Transverse C-curve arch

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const gridCount = (segV + 1) * (segU + 1);

  // Build top surface (layer 0) and underside surface (layer 1)
  for (let layer = 0; layer < 2; layer++) {
    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0 = cuticle, 1 = tip
      const hw = nailHalfWidthAt(v, shape, baseHalfW);
      const z = -v * totalLen;

      // Sagittal apex profile: rises cleanly from cuticle pocket (v=0) to apex (~v=0.36), slopes down gracefully
      const cuticleTuck = v < 0.08 ? -0.024 * Math.pow(1 - v / 0.08, 2) : 0;
      const apex = Math.sin(Math.min(1, v * 1.15) * Math.PI) * 0.042;
      const tipDroop = v > 0.56 ? -Math.pow((v - 0.56) / 0.44, 1.6) * (0.018 * scale) : 0;
      const spineY = cuticleTuck + apex + tipDroop;

      for (let iu = 0; iu <= segU; iu++) {
        const uNorm = iu / segU; // 0..1
        const s = uNorm * 2 - 1; // -1..+1
        const x = s * hw;

        // C-curve drops at sidewalls; slightly softer C-curve at extreme tip
        const cWeight = 1 - Math.pow(v, 2.2) * 0.22;
        const cArch = (1 - s * s) * cCurveAmp * cWeight - cCurveAmp * 0.42;

        // Taper edge thickness near cuticle and lateral sidewalls for flush fit
        const edgeFactor = (1 - Math.pow(s, 4) * 0.45) * (v < 0.08 ? v / 0.08 : 1);
        const yOffset = layer === 0 ? 0 : -thickness * (0.35 + 0.65 * edgeFactor);

        const y = spineY + cArch + yOffset;
        positions.push(x, y, z);
        uvs.push(uNorm, v);
      }
    }
  }

  // Top triangles
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // Bottom triangles (reversed winding)
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = gridCount + iv * (segU + 1) + iu;
      const b = a + 1;
      const c = gridCount + (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  // Stitch perimeter free edge & sidewalls so nail has visible 3D thickness
  // Left sidewall (iu = 0)
  for (let iv = 0; iv < segV; iv++) {
    const t0 = iv * (segU + 1);
    const t1 = (iv + 1) * (segU + 1);
    const b0 = gridCount + t0;
    const b1 = gridCount + t1;
    indices.push(t0, b0, t1);
    indices.push(t1, b0, b1);
  }
  // Right sidewall (iu = segU)
  for (let iv = 0; iv < segV; iv++) {
    const t0 = iv * (segU + 1) + segU;
    const t1 = (iv + 1) * (segU + 1) + segU;
    const b0 = gridCount + t0;
    const b1 = gridCount + t1;
    indices.push(t0, t1, b0);
    indices.push(t1, b1, b0);
  }
  // Free edge tip (iv = segV)
  for (let iu = 0; iu < segU; iu++) {
    const t0 = segV * (segU + 1) + iu;
    const t1 = t0 + 1;
    const b0 = gridCount + t0;
    const b1 = gridCount + t1;
    indices.push(t0, b0, t1);
    indices.push(t1, b0, b1);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a subtle U-shaped cuticle collar / proximal & lateral nail fold cuff
 */
function createCuticleFoldGeometry(width: number, bedLen: number): THREE.BufferGeometry {
  const stations: LoftStation[] = [];
  const arcSegs = 22;
  const hw = width * 0.56;
  const foldBack = bedLen * 0.56;

  for (let i = 0; i <= arcSegs; i++) {
    const u = i / arcSegs; // 0 = left tip side, 0.5 = cuticle center, 1 = right tip side
    const ang = u * Math.PI; // 0..PI
    const x = -Math.cos(ang) * hw;
    // Horseshoe curve wrapping around cuticle base (z = +0.04) forward along sidewalls (z = -foldBack)
    const z = -Math.sin(ang) * -0.055 - (1 - Math.sin(ang)) * foldBack;
    const ySideDrop = -(1 - Math.sin(ang)) * width * 0.14;
    const thick = 0.036 * (0.45 + 0.55 * Math.sin(ang));

    stations.push({
      center: new THREE.Vector3(x, ySideDrop, z),
      rx: thick * 1.15,
      ry: thick * 0.75,
      vCoord: 0.72 + Math.sin(ang) * 0.08,
    });
  }
  return createLoftedGeometry(stations, 12);
}

/**
 * Builds a delicate 3D outline ring around the nail plate for selection feedback
 */
export function createNailSelectionRingGeometry(
  shape: NailShape,
  length: NailLength,
  width: number,
  baseLength: number
): THREE.BufferGeometry {
  const segV = 24;
  const baseHalfW = width * 0.54;
  const scale = LENGTH_SCALE[length];
  const bedLen = baseLength * 0.64;
  const freeLen = baseLength * 0.44 * scale;
  const totalLen = bedLen + freeLen;
  const cCurveAmp = width * 0.19;

  const pts: THREE.Vector3[] = [];
  // Trace right side cuticle -> tip
  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const hw = nailHalfWidthAt(v, shape, baseHalfW) + 0.022;
    const z = -v * totalLen - 0.01;
    const apex = Math.sin(Math.min(1, v * 1.15) * Math.PI) * 0.042;
    const tipDroop = v > 0.56 ? -Math.pow((v - 0.56) / 0.44, 1.6) * (0.018 * scale) : 0;
    const y = apex + tipDroop - cCurveAmp * 0.36 + 0.018;
    pts.push(new THREE.Vector3(hw, y, z));
  }
  // Trace left side tip -> cuticle
  for (let iv = segV; iv >= 0; iv--) {
    const v = iv / segV;
    const hw = nailHalfWidthAt(v, shape, baseHalfW) + 0.022;
    const z = -v * totalLen - 0.01;
    const apex = Math.sin(Math.min(1, v * 1.15) * Math.PI) * 0.042;
    const tipDroop = v > 0.56 ? -Math.pow((v - 0.56) / 0.44, 1.6) * (0.018 * scale) : 0;
    const y = apex + tipDroop - cCurveAmp * 0.36 + 0.018;
    pts.push(new THREE.Vector3(-hw, y, z));
  }

  return new THREE.BufferGeometry().setFromPoints(pts);
}

interface DigitSpec {
  id: string;
  base: THREE.Vector3;
  yaw: number; // angle in XZ (rad)
  pitch: number; // initial elevation/droop (rad)
  curl: number; // natural relaxed salon curve along joints
  twist: number; // axial roll (rad)
  totalLen: number;
  baseRx: number;
  baseRy: number;
  nailWidth: number;
  nailBaseLen: number;
  isThumb?: boolean;
  isToe?: boolean;
}

function buildAnatomicalDigit(
  spec: DigitSpec,
  skinMaterial: THREE.Material,
  cuticleMaterial: THREE.Material
): {
  digitGroup: THREE.Group;
  skinMesh: THREE.Mesh;
  nailMount: THREE.Group;
  nailWidth: number;
  nailBaseLen: number;
} {
  const digitGroup = new THREE.Group();
  digitGroup.position.copy(spec.base);
  digitGroup.rotation.order = 'YXZ';
  digitGroup.rotation.y = spec.yaw;

  const numStations = spec.isToe ? 26 : 34;
  const stations: LoftStation[] = [];

  let cuticlePos = new THREE.Vector3();
  let cuticlePitch = 0;

  for (let i = 0; i < numStations; i++) {
    const t = i / (numStations - 1); // 0 = knuckle/base inside palm, 1 = fingertip

    // Relaxed anatomical curve in local YZ plane: gentle arch then graceful dip
    const archCurve =
      spec.pitch * t +
      (spec.isToe
        ? -spec.curl * Math.pow(t, 1.8)
        : Math.sin(t * Math.PI * 0.85) * 0.055 - spec.curl * Math.pow(Math.max(0, t - 0.25), 1.55));

    const z = -t * spec.totalLen;
    const y = archCurve;

    // Cross-section profile modulation (knuckle flares, phalangeal taper, rounded tip)
    let taper = 1.0 - 0.26 * Math.pow(t, 0.9);
    if (spec.isThumb && t < 0.28) {
      // Smoothly flare into thenar muscle base
      taper += 0.34 * Math.pow(1 - t / 0.28, 1.6);
    }

    // Subtle phalangeal joint swells (PIP ~0.35, DIP ~0.68)
    let jointSwell = 0;
    if (!spec.isToe) {
      const pip = Math.exp(-Math.pow((t - 0.34) / 0.07, 2)) * 0.095;
      const dip = Math.exp(-Math.pow((t - 0.67) / 0.065, 2)) * 0.075;
      jointSwell = pip + dip;
    } else {
      const ip = Math.exp(-Math.pow((t - 0.48) / 0.1, 2)) * 0.06;
      jointSwell = ip;
    }

    // Smooth dome cap over the final 13% of fingertip/toe pad
    let tipDome = 1.0;
    if (t > 0.86) {
      const d = (t - 0.86) / 0.14;
      tipDome = Math.sqrt(Math.max(0.006, 1 - d * d * 0.985));
    }

    const rx = spec.baseRx * taper * (1 + jointSwell * 0.65) * tipDome;
    const ry = spec.baseRy * taper * (1 + jointSwell * 0.5) * tipDome;

    // Recessed nail bed between t=0.70 and t=0.95 (or 0.52..0.88 on short toes)
    const bedStart = spec.isToe ? 0.5 : 0.7;
    const bedEnd = spec.isToe ? 0.92 : 0.95;
    let nailBedDip = 0;
    if (t >= bedStart && t <= bedEnd) {
      const bt = (t - bedStart) / (bedEnd - bedStart);
      nailBedDip = Math.sin(bt * Math.PI);
    }

    stations.push({
      center: new THREE.Vector3(0, y, z),
      rx,
      ry,
      flatBottom: 0.42 + 0.25 * t,
      knuckleLump: jointSwell * 1.15,
      nailBedDip,
      twist: spec.twist,
      vCoord: t,
    });

    const cuticleT = spec.isToe ? 0.51 : 0.715;
    if (Math.abs(t - cuticleT) < 1 / (numStations - 1)) {
      cuticlePos.set(0, y + ry * 0.88, z);
    }
  }

  // Exact tangent pitch at cuticle station for nail plate alignment
  const cutIdx = Math.round((spec.isToe ? 0.51 : 0.715) * (numStations - 1));
  const pPrev = stations[Math.max(0, cutIdx - 1)].center;
  const pNext = stations[Math.min(numStations - 1, cutIdx + 1)].center;
  const dz = pNext.z - pPrev.z;
  const dy = pNext.y - pPrev.y;
  cuticlePitch = Math.atan2(dy, -dz);

  // Align cuticle mount cleanly with twisted finger frame
  const cuticleRy = stations[cutIdx].ry;
  cuticlePos.copy(stations[cutIdx].center);
  const upVec = new THREE.Vector3(0, cuticleRy * 0.9, 0).applyAxisAngle(
    new THREE.Vector3(0, 0, -1),
    spec.twist
  );
  cuticlePos.add(upVec);

  const skinGeom = createLoftedGeometry(stations, spec.isToe ? 24 : 28);
  const skinMesh = new THREE.Mesh(skinGeom, skinMaterial);
  skinMesh.castShadow = true;
  skinMesh.receiveShadow = true;
  digitGroup.add(skinMesh);

  const nailMount = new THREE.Group();
  nailMount.position.copy(cuticlePos);
  nailMount.rotation.order = 'ZYX';
  nailMount.rotation.z = -spec.twist;
  nailMount.rotation.x = cuticlePitch - 0.035;
  digitGroup.add(nailMount);

  // Sculpted proximal & lateral nail fold cuff
  const cuffGeom = createCuticleFoldGeometry(spec.nailWidth, spec.nailBaseLen * 0.62);
  const cuffMesh = new THREE.Mesh(cuffGeom, cuticleMaterial);
  cuffMesh.castShadow = true;
  cuffMesh.receiveShadow = true;
  cuffMesh.position.set(0, -0.008, 0.012);
  nailMount.add(cuffMesh);

  return {
    digitGroup,
    skinMesh,
    nailMount,
    nailWidth: spec.nailWidth,
    nailBaseLen: spec.nailBaseLen,
  };
}

function buildHandBodyGeometry(): THREE.BufferGeometry {
  // Forearm -> Wrist -> Dorsal Metacarpal Palm -> Interdigital Knuckle Ridge
  // Z: +3.35 (forearm base) -> -0.68 (distal knuckle saddle)
  const stations: LoftStation[] = [
    { center: new THREE.Vector3(0.0, 0.24, 3.35), rx: 0.94, ry: 0.6, flatBottom: 0.35, vCoord: 0.0 },
    { center: new THREE.Vector3(0.0, 0.22, 2.75), rx: 0.88, ry: 0.55, flatBottom: 0.4, vCoord: 0.14 },
    // Slender wrist crease with subtle ulnar head
    { center: new THREE.Vector3(0.0, 0.19, 2.15), rx: 0.85, ry: 0.5, flatBottom: 0.45, vCoord: 0.28 },
    // Proximal palm / carpal widening + thenar bulge (-X)
    { center: new THREE.Vector3(-0.08, 0.22, 1.55), rx: 1.08, ry: 0.54, flatBottom: 0.55, flatTop: 0.2, dorsalRidge: 0.015, vCoord: 0.44 },
    // Mid-palm widest across thumb web & hypothenar
    { center: new THREE.Vector3(-0.1, 0.26, 0.88), rx: 1.32, ry: 0.55, flatBottom: 0.62, flatTop: 0.28, dorsalRidge: 0.025, vCoord: 0.64 },
    // Distal metacarpal arch
    { center: new THREE.Vector3(-0.02, 0.29, 0.22), rx: 1.32, ry: 0.47, flatBottom: 0.62, flatTop: 0.32, dorsalRidge: 0.032, vCoord: 0.82 },
    // Knuckle ridge (MCP line)
    { center: new THREE.Vector3(0.0, 0.28, -0.32), rx: 1.24, ry: 0.35, flatBottom: 0.58, flatTop: 0.28, knuckleLump: 0.08, vCoord: 0.94 },
    // Smooth distal taper into interdigital webs
    { center: new THREE.Vector3(0.0, 0.25, -0.58), rx: 1.02, ry: 0.22, flatBottom: 0.5, vCoord: 1.0 },
  ];

  return createLoftedGeometry(stations, 36);
}

function buildFootBodyGeometry(): THREE.BufferGeometry {
  // Lower Ankle -> Heel & Instep -> Midfoot Arch -> Metatarsal Ball -> Toe Line
  const stations: LoftStation[] = [
    // Lower leg/ankle rising gently upward
    { center: new THREE.Vector3(0.02, 1.08, 2.95), rx: 0.82, ry: 0.78, flatBottom: 0.1, vCoord: 0.0 },
    { center: new THREE.Vector3(0.02, 0.82, 2.52), rx: 0.84, ry: 0.76, flatBottom: 0.15, vCoord: 0.12 },
    // Calcaneus / ankle transition & malleoli
    { center: new THREE.Vector3(0.02, 0.62, 2.02), rx: 0.88, ry: 0.72, flatBottom: 0.45, vCoord: 0.26 },
    // High dorsal instep + plantar longitudinal arch
    { center: new THREE.Vector3(0.04, 0.56, 1.38), rx: 0.9, ry: 0.62, flatBottom: 0.58, flatTop: 0.12, vCoord: 0.44 },
    // Midfoot slope
    { center: new THREE.Vector3(0.08, 0.44, 0.68), rx: 0.98, ry: 0.48, flatBottom: 0.7, dorsalRidge: 0.022, vCoord: 0.64 },
    // Ball of foot / metatarsal widening
    { center: new THREE.Vector3(0.11, 0.3, -0.08), rx: 1.13, ry: 0.35, flatBottom: 0.78, flatTop: 0.2, dorsalRidge: 0.026, vCoord: 0.82 },
    // Metatarsal heads (toe bases)
    { center: new THREE.Vector3(0.11, 0.22, -0.68), rx: 1.08, ry: 0.26, flatBottom: 0.76, vCoord: 0.94 },
    // Distal toe-web round-off
    { center: new THREE.Vector3(0.05, 0.2, -0.94), rx: 0.88, ry: 0.17, flatBottom: 0.7, vCoord: 1.0 },
  ];

  return createLoftedGeometry(stations, 36);
}

export interface FingerRigEntry {
  id: FingerId;
  nailMount: THREE.Group;
  nailMesh: THREE.Mesh;
  ringLine: THREE.LineLoop;
  width: number;
  baseLen: number;
}

export interface ToeRigEntry {
  id: ToeId;
  nailMount: THREE.Group;
  nailMesh: THREE.Mesh;
  ringLine: THREE.LineLoop;
  width: number;
  baseLen: number;
}

export interface BuiltLimbRig {
  root: THREE.Group;
  fingers: Record<FingerId, FingerRigEntry>;
  toes: Record<ToeId, ToeRigEntry>;
  updateNailShapes: (shape: NailShape, length: NailLength) => void;
  updateSelectionRings: (selectedFinger: FingerId | 'all', selectedToe: ToeId | 'all') => void;
  dispose: () => void;
}

function createSalonCushion(cushionMaterial: THREE.Material, shadowMaterial: THREE.Material, width: number, depth: number): THREE.Group {
  const group = new THREE.Group();

  // Soft pillowed salon manicure cushion
  const cushionGeom = new THREE.CylinderGeometry(1, 1.04, 0.32, 40, 4);
  cushionGeom.scale(width * 0.52, 1, depth * 0.5);
  // Gently round top of cushion
  const pos = cushionGeom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > 0) {
      const nx = x / (width * 0.52);
      const nz = z / (depth * 0.5);
      const r2 = Math.min(1, nx * nx + nz * nz);
      pos.setY(i, y + (1 - r2) * 0.08);
    }
  }
  cushionGeom.computeVertexNormals();

  const cushionMesh = new THREE.Mesh(cushionGeom, cushionMaterial);
  cushionMesh.position.set(0, -0.22, 0.72);
  cushionMesh.receiveShadow = true;
  cushionMesh.castShadow = true;
  group.add(cushionMesh);

  // Soft contact shadow disc on studio table
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.5, depth * 1.45),
    shadowMaterial
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -0.39, 0.72);
  group.add(shadowPlane);

  return group;
}

export function buildAnatomicalStudioRig(
  skinMaterial: THREE.Material,
  cuticleMaterial: THREE.Material,
  fingerMaterials: Record<FingerId, THREE.Material>,
  toeMaterials: Record<ToeId, THREE.Material>,
  cushionMaterial: THREE.Material,
  shadowMaterial: THREE.Material,
  initialShape: NailShape,
  initialLength: NailLength
): {
  handGroup: THREE.Group;
  footGroup: THREE.Group;
  rig: BuiltLimbRig;
} {
  const disposableGeoms: THREE.BufferGeometry[] = [];
  const disposableLineMats: THREE.LineBasicMaterial[] = [];

  // ── 1. HAND GROUP ────────────────────────────────────────────────────────────
  const handGroup = new THREE.Group();

  const handCushion = createSalonCushion(cushionMaterial, shadowMaterial, 3.6, 4.4);
  disposableGeoms.push(
    (handCushion.children[0] as THREE.Mesh).geometry,
    (handCushion.children[1] as THREE.Mesh).geometry
  );
  handGroup.add(handCushion);

  const palmGeom = buildHandBodyGeometry();
  disposableGeoms.push(palmGeom);
  const palmMesh = new THREE.Mesh(palmGeom, skinMaterial);
  palmMesh.castShadow = true;
  palmMesh.receiveShadow = true;
  palmMesh.userData = { kind: 'finger', id: 'all' };
  handGroup.add(palmMesh);

  const fingerSpecs: Record<FingerId, DigitSpec> = {
    thumb: {
      id: 'thumb',
      base: new THREE.Vector3(-0.96, 0.14, 1.02),
      yaw: 0.62, // angled ~35 deg outward
      pitch: 0.12,
      curl: 0.18,
      twist: -0.46, // natural pronation on right hand so thumbnail tilts outward (-X) and up (+Y)
      totalLen: 1.84,
      baseRx: 0.31,
      baseRy: 0.275,
      nailWidth: 0.42,
      nailBaseLen: 0.46,
      isThumb: true,
    },
    index: {
      id: 'index',
      base: new THREE.Vector3(-0.92, 0.28, -0.26),
      yaw: 0.085,
      pitch: 0.02,
      curl: 0.16,
      twist: -0.04,
      totalLen: 2.34,
      baseRx: 0.265,
      baseRy: 0.24,
      nailWidth: 0.365,
      nailBaseLen: 0.46,
    },
    middle: {
      id: 'middle',
      base: new THREE.Vector3(-0.28, 0.32, -0.34),
      yaw: 0.01,
      pitch: 0.02,
      curl: 0.17,
      twist: 0.0,
      totalLen: 2.62,
      baseRx: 0.275,
      baseRy: 0.248,
      nailWidth: 0.385,
      nailBaseLen: 0.49,
    },
    ring: {
      id: 'ring',
      base: new THREE.Vector3(0.35, 0.28, -0.24),
      yaw: -0.055,
      pitch: 0.015,
      curl: 0.18,
      twist: 0.03,
      totalLen: 2.4,
      baseRx: 0.26,
      baseRy: 0.235,
      nailWidth: 0.36,
      nailBaseLen: 0.46,
    },
    pinky: {
      id: 'pinky',
      base: new THREE.Vector3(0.92, 0.21, -0.02),
      yaw: -0.145,
      pitch: 0.01,
      curl: 0.19,
      twist: 0.07,
      totalLen: 1.9,
      baseRx: 0.225,
      baseRy: 0.205,
      nailWidth: 0.31,
      nailBaseLen: 0.39,
    },
  };

  const fingers = {} as Record<FingerId, FingerRigEntry>;

  (Object.keys(fingerSpecs) as FingerId[]).forEach((fid) => {
    const spec = fingerSpecs[fid];
    const built = buildAnatomicalDigit(spec, skinMaterial, cuticleMaterial);
    disposableGeoms.push(built.skinMesh.geometry);
    built.skinMesh.userData = { kind: 'finger', id: fid };
    handGroup.add(built.digitGroup);

    const nailGeom = createNailPlateGeometry(
      initialShape,
      initialLength,
      built.nailWidth,
      built.nailBaseLen
    );
    const nailMesh = new THREE.Mesh(nailGeom, fingerMaterials[fid]);
    nailMesh.castShadow = true;
    nailMesh.receiveShadow = true;
    nailMesh.userData = { kind: 'finger', id: fid };
    built.nailMount.add(nailMesh);

    const ringGeom = createNailSelectionRingGeometry(
      initialShape,
      initialLength,
      built.nailWidth,
      built.nailBaseLen
    );
    const ringMat = new THREE.LineBasicMaterial({
      color: '#8C3B4D',
      transparent: true,
      opacity: 0,
    });
    disposableLineMats.push(ringMat);
    const ringLine = new THREE.LineLoop(ringGeom, ringMat);
    ringLine.visible = false;
    built.nailMount.add(ringLine);

    fingers[fid] = {
      id: fid,
      nailMount: built.nailMount,
      nailMesh,
      ringLine,
      width: built.nailWidth,
      baseLen: built.nailBaseLen,
    };
  });

  // ── 2. FOOT GROUP ────────────────────────────────────────────────────────────
  const footGroup = new THREE.Group();

  const footCushion = createSalonCushion(cushionMaterial, shadowMaterial, 3.2, 4.3);
  disposableGeoms.push(
    (footCushion.children[0] as THREE.Mesh).geometry,
    (footCushion.children[1] as THREE.Mesh).geometry
  );
  footGroup.add(footCushion);

  const footGeom = buildFootBodyGeometry();
  disposableGeoms.push(footGeom);
  const footMesh = new THREE.Mesh(footGeom, skinMaterial);
  footMesh.castShadow = true;
  footMesh.receiveShadow = true;
  footMesh.userData = { kind: 'toe', id: 'all' };
  footGroup.add(footMesh);

  const toeSpecs: Record<ToeId, DigitSpec> = {
    big: {
      id: 'big',
      base: new THREE.Vector3(-0.62, 0.2, -0.78),
      yaw: 0.04,
      pitch: 0.02,
      curl: 0.09,
      twist: 0.02,
      totalLen: 0.96,
      baseRx: 0.34,
      baseRy: 0.245,
      nailWidth: 0.48,
      nailBaseLen: 0.36,
      isToe: true,
    },
    second: {
      id: 'second',
      base: new THREE.Vector3(-0.08, 0.2, -0.82),
      yaw: -0.01,
      pitch: 0.01,
      curl: 0.11,
      twist: 0.0,
      totalLen: 0.88,
      baseRx: 0.185,
      baseRy: 0.185,
      nailWidth: 0.255,
      nailBaseLen: 0.26,
      isToe: true,
    },
    middle: {
      id: 'middle',
      base: new THREE.Vector3(0.32, 0.19, -0.74),
      yaw: -0.04,
      pitch: 0.0,
      curl: 0.11,
      twist: -0.02,
      totalLen: 0.78,
      baseRx: 0.17,
      baseRy: 0.17,
      nailWidth: 0.23,
      nailBaseLen: 0.23,
      isToe: true,
    },
    fourth: {
      id: 'fourth',
      base: new THREE.Vector3(0.69, 0.17, -0.62),
      yaw: -0.075,
      pitch: -0.01,
      curl: 0.1,
      twist: -0.04,
      totalLen: 0.67,
      baseRx: 0.155,
      baseRy: 0.155,
      nailWidth: 0.205,
      nailBaseLen: 0.2,
      isToe: true,
    },
    pinky: {
      id: 'pinky',
      base: new THREE.Vector3(1.01, 0.15, -0.44),
      yaw: -0.125,
      pitch: -0.015,
      curl: 0.09,
      twist: -0.07,
      totalLen: 0.54,
      baseRx: 0.142,
      baseRy: 0.142,
      nailWidth: 0.175,
      nailBaseLen: 0.17,
      isToe: true,
    },
  };

  const toes = {} as Record<ToeId, ToeRigEntry>;

  (Object.keys(toeSpecs) as ToeId[]).forEach((tid) => {
    const spec = toeSpecs[tid];
    const built = buildAnatomicalDigit(spec, skinMaterial, cuticleMaterial);
    disposableGeoms.push(built.skinMesh.geometry);
    built.skinMesh.userData = { kind: 'toe', id: tid };
    footGroup.add(built.digitGroup);

    const toeShape: NailShape = tid === 'pinky' ? 'oval' : 'squoval';
    const nailGeom = createNailPlateGeometry(toeShape, 'short', built.nailWidth, built.nailBaseLen);
    const nailMesh = new THREE.Mesh(nailGeom, toeMaterials[tid]);
    nailMesh.castShadow = true;
    nailMesh.receiveShadow = true;
    nailMesh.userData = { kind: 'toe', id: tid };
    built.nailMount.add(nailMesh);

    const ringGeom = createNailSelectionRingGeometry(
      toeShape,
      'short',
      built.nailWidth,
      built.nailBaseLen
    );
    const ringMat = new THREE.LineBasicMaterial({
      color: '#8C3B4D',
      transparent: true,
      opacity: 0,
    });
    disposableLineMats.push(ringMat);
    const ringLine = new THREE.LineLoop(ringGeom, ringMat);
    ringLine.visible = false;
    built.nailMount.add(ringLine);

    toes[tid] = {
      id: tid,
      nailMount: built.nailMount,
      nailMesh,
      ringLine,
      width: built.nailWidth,
      baseLen: built.nailBaseLen,
    };
  });

  const root = new THREE.Group();
  root.add(handGroup);
  root.add(footGroup);

  const updateNailShapes = (shape: NailShape, length: NailLength) => {
    (Object.keys(fingers) as FingerId[]).forEach((fid) => {
      const entry = fingers[fid];
      const oldGeom = entry.nailMesh.geometry;
      entry.nailMesh.geometry = createNailPlateGeometry(shape, length, entry.width, entry.baseLen);
      oldGeom.dispose();

      const oldRing = entry.ringLine.geometry;
      entry.ringLine.geometry = createNailSelectionRingGeometry(
        shape,
        length,
        entry.width,
        entry.baseLen
      );
      oldRing.dispose();
    });
  };

  const updateSelectionRings = (
    selectedFinger: FingerId | 'all',
    selectedToe: ToeId | 'all'
  ) => {
    (Object.keys(fingers) as FingerId[]).forEach((fid) => {
      const entry = fingers[fid];
      const active = selectedFinger === fid;
      entry.ringLine.visible = active;
      (entry.ringLine.material as THREE.LineBasicMaterial).opacity = active ? 0.92 : 0;
    });
    (Object.keys(toes) as ToeId[]).forEach((tid) => {
      const entry = toes[tid];
      const active = selectedToe === tid;
      entry.ringLine.visible = active;
      (entry.ringLine.material as THREE.LineBasicMaterial).opacity = active ? 0.92 : 0;
    });
  };

  const dispose = () => {
    disposableGeoms.forEach((g) => g.dispose());
    disposableLineMats.forEach((m) => m.dispose());
    (Object.keys(fingers) as FingerId[]).forEach((fid) => {
      fingers[fid].nailMesh.geometry.dispose();
      fingers[fid].ringLine.geometry.dispose();
    });
    (Object.keys(toes) as ToeId[]).forEach((tid) => {
      toes[tid].nailMesh.geometry.dispose();
      toes[tid].ringLine.geometry.dispose();
    });
  };

  return {
    handGroup,
    footGroup,
    rig: {
      root,
      fingers,
      toes,
      updateNailShapes,
      updateSelectionRings,
      dispose,
    },
  };
}
