import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HAYGOLD_IMAGES } from '../data/haygoldData';

THREE.Cache.enabled = true;

export interface PouchTextures {
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  updateWeightLabel: (weightLabel: string) => void;
  dispose: () => void;
}

/**
 * Generates high-resolution PBR Albedo, Roughness, and Micro-grain Bump maps
 * preserving the authentic HAYGOLD crest, Cormorant Garamond wordmark, and metallic gold foil details.
 */
export function createPouchPBRTextures(
  initialWeight = '500g',
  maxAnisotropy = 4,
): PouchTextures {
  const width = 768;
  const height = 1024;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  let currentWeight = initialWeight;
  let loadedCrestImg: HTMLImageElement | null = null;

  const drawTextureMaps = () => {
    if (aCtx) {
      // Matte obsidian base gradient
      const bg = aCtx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, '#14100e');
      bg.addColorStop(0.45, '#090909');
      bg.addColorStop(1, '#120c09');
      aCtx.fillStyle = bg;
      aCtx.fillRect(0, 0, width, height);

      // Subtle tactile matte paper-foil grain
      for (let i = 0; i < 2400; i++) {
        const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
        const px = Math.abs(x) * width;
        const py = Math.abs(y) * height;
        aCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.08)';
        aCtx.fillRect(px, py, 2, 2);
      }

      // Outer & inner metallic gold border
      aCtx.strokeStyle = '#C9A34A';
      aCtx.lineWidth = 4;
      aCtx.strokeRect(36, 40, width - 72, height - 80);

      aCtx.strokeStyle = 'rgba(230, 199, 122, 0.42)';
      aCtx.lineWidth = 1.5;
      aCtx.strokeRect(52, 56, width - 104, height - 112);

      // Top heat-seal crimp crease
      aCtx.strokeStyle = 'rgba(201, 163, 74, 0.35)';
      aCtx.lineWidth = 2;
      aCtx.beginPath();
      aCtx.moveTo(36, 126);
      aCtx.lineTo(width - 36, 126);
      aCtx.stroke();

      // Crest medallion frame
      const cx = width / 2;
      const cy = 285;
      aCtx.save();
      aCtx.beginPath();
      aCtx.arc(cx, cy, 86, 0, Math.PI * 2);
      aCtx.fillStyle = '#F5F0E7';
      aCtx.fill();
      aCtx.lineWidth = 4;
      aCtx.strokeStyle = '#C9A34A';
      aCtx.stroke();

      if (loadedCrestImg) {
        aCtx.beginPath();
        aCtx.arc(cx, cy, 80, 0, Math.PI * 2);
        aCtx.clip();
        aCtx.drawImage(loadedCrestImg, cx - 98, cy - 98, 196, 196);
      } else {
        // Authentic vector fallback crest
        aCtx.beginPath();
        aCtx.arc(cx, cy, 72, 0, Math.PI * 2);
        aCtx.strokeStyle = '#C9A34A';
        aCtx.lineWidth = 2;
        aCtx.stroke();

        aCtx.fillStyle = '#E6C77A';
        aCtx.font = '600 58px "Cormorant Garamond", Georgia, serif';
        aCtx.textAlign = 'center';
        aCtx.textBaseline = 'middle';
        aCtx.fillText('H', cx, cy + 2);
      }
      aCtx.restore();

      // Gold foil brand wordmark
      const goldGrad = aCtx.createLinearGradient(160, 440, width - 160, 490);
      goldGrad.addColorStop(0, '#B98E34');
      goldGrad.addColorStop(0.5, '#F6E2A5');
      goldGrad.addColorStop(1, '#C9A34A');
      aCtx.fillStyle = goldGrad;
      aCtx.font = '500 84px "Cormorant Garamond", Georgia, serif';
      aCtx.textAlign = 'center';
      aCtx.textBaseline = 'alphabetic';
      aCtx.fillText('HAYGOLD', cx, 475);

      // 100% ARABICA eyebrow
      aCtx.fillStyle = '#E6C77A';
      aCtx.font = '600 22px "Manrope", sans-serif';
      aCtx.fillText('100% ARABICA', cx, 534);

      // Gold divider line
      aCtx.strokeStyle = '#C9A34A';
      aCtx.lineWidth = 2;
      aCtx.beginPath();
      aCtx.moveTo(220, 570);
      aCtx.lineTo(width - 220, 570);
      aCtx.stroke();

      // Roast & Format
      aCtx.fillStyle = '#F5F0E7';
      aCtx.font = '500 28px "Manrope", sans-serif';
      aCtx.fillText('MEDIUM ROAST', cx, 632);

      aCtx.fillStyle = '#D1C5B2';
      aCtx.font = '500 20px "Manrope", sans-serif';
      aCtx.fillText('WHOLE COFFEE BEANS', cx, 676);

      // Net Weight Foil Badge
      aCtx.strokeStyle = 'rgba(201, 163, 74, 0.7)';
      aCtx.lineWidth = 2;
      aCtx.strokeRect(cx - 125, 735, 250, 62);
      aCtx.fillStyle = '#E6C77A';
      aCtx.font = '600 24px "Manrope", sans-serif';
      aCtx.fillText(`${currentWeight.toUpperCase()} · NET WT`, cx, 775);

      // Bottom Signature Copy
      aCtx.fillStyle = '#9A8F7E';
      aCtx.font = '500 17px "Manrope", sans-serif';
      aCtx.fillText('CRAFTED FOR A REFINED EXPERIENCE', cx, 910);
    }

    if (rCtx) {
      // Matte pouch surface = high roughness (0.72 -> ~184), metallic gold foil = low roughness (0.20 -> ~51)
      rCtx.fillStyle = 'rgb(184, 184, 184)';
      rCtx.fillRect(0, 0, width, height);

      // Glossy metallic gold border & text zones
      rCtx.strokeStyle = 'rgb(52, 52, 52)';
      rCtx.lineWidth = 6;
      rCtx.strokeRect(36, 40, width - 72, height - 80);

      rCtx.fillStyle = 'rgb(58, 58, 58)';
      rCtx.beginPath();
      rCtx.arc(width / 2, 285, 86, 0, Math.PI * 2);
      rCtx.fill();
      rCtx.fillRect(140, 410, width - 280, 140);
      rCtx.fillRect(width / 2 - 125, 735, 250, 62);
    }

    if (bCtx) {
      bCtx.fillStyle = 'rgb(128, 128, 128)';
      bCtx.fillRect(0, 0, width, height);
      // Embossed foil border & typography
      bCtx.strokeStyle = 'rgb(210, 210, 210)';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(36, 40, width - 72, height - 80);

      // Crimp rib lines at top
      for (let y = 52; y < 120; y += 8) {
        bCtx.fillStyle = y % 16 === 0 ? 'rgb(175,175,175)' : 'rgb(95,95,95)';
        bCtx.fillRect(42, y, width - 84, 4);
      }

      bCtx.fillStyle = 'rgb(205, 205, 205)';
      bCtx.beginPath();
      bCtx.arc(width / 2, 285, 86, 0, Math.PI * 2);
      bCtx.fill();
    }
  };

  drawTextureMaps();

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = maxAnisotropy;
  albedoMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  // Attempt loading real HAYGOLD crest image into canvas medallion if CORS allows
  const crestImg = new Image();
  crestImg.crossOrigin = 'anonymous';
  crestImg.onload = () => {
    loadedCrestImg = crestImg;
    drawTextureMaps();
    albedoMap.needsUpdate = true;
  };
  crestImg.src = HAYGOLD_IMAGES.logo;

  return {
    albedoMap,
    roughnessMap,
    bumpMap,
    updateWeightLabel: (weightLabel: string) => {
      if (weightLabel === currentWeight) return;
      currentWeight = weightLabel;
      drawTextureMaps();
      albedoMap.needsUpdate = true;
    },
    dispose: () => {
      albedoMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Generates procedural roasted Arabica bean albedo & bump CanvasTextures.
 */
export function createBeanPBRTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
} {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d');

  if (ctx && bCtx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#3e2316');
    grad.addColorStop(0.5, '#2b170e');
    grad.addColorStop(1, '#1e0f09');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = 'rgb(128,128,128)';
    bCtx.fillRect(0, 0, size, size);

    // Roasted bean organic pores & roast mottling
    for (let i = 0; i < 900; i++) {
      const px = Math.abs((Math.sin(i * 19.31) * 43758.54) % 1) * size;
      const py = Math.abs((Math.cos(i * 47.17) * 28411.13) % 1) * size;
      const r = 1 + (i % 3);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(85, 50, 32, 0.25)' : 'rgba(14, 7, 4, 0.22)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = i % 2 === 0 ? 'rgb(155,155,155)' : 'rgb(100,100,100)';
      bCtx.fillRect(px, py, r, r);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Sculpted 3D Coffee Bean Geometry with natural dome, flattened belly, and S-curve center crease.
 */
export function createSculptedBeanGeometry(detail = 22): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.16, detail, Math.max(12, Math.floor(detail * 0.75)));
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) * 1.46;
    let z = pos.getZ(i) * 0.76;

    // Subtle S-curve fissure along the belly
    const sCurve = Math.sin(y * 8.5) * 0.015;
    if (z > 0) {
      const distFromSeam = x - sCurve;
      const seamDepth = Math.exp(-Math.pow(distFromSeam * 18, 2)) * 0.068;
      z -= seamDepth;
    } else {
      z *= 0.78;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a realistic 7-part composite Stand-Up Gusseted HAYGOLD Coffee Pouch (THREE.Group)
 * with pillow contour, top heat-seal crimp, side fin seams, degassing aroma valve,
 * embossed metallic gold foil frame, and weighted base.
 */
export function buildCompositeHaygoldPouch(textures: PouchTextures): THREE.Group {
  const pouchGroup = new THREE.Group();
  pouchGroup.name = 'HAYGOLD_Pouch_Assembly';

  // 1. Sculpted Pillow Body with tapered top & fuller gusset base
  const bodyGeo = new THREE.BoxGeometry(1.78, 2.46, 0.62, 16, 22, 8);
  const pos = bodyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    // Normalized vertical height (-1 bottom to +1 top)
    const ny = y / 1.23;
    // Gusset widens near the bottom and tapers cleanly toward top seal
    const widthTaper = 1.0 - Math.max(0, ny) * 0.045;
    const depthProfile = 0.72 + (1 - ny) * 0.24 - Math.pow(Math.max(0, ny - 0.55), 2) * 1.45;
    // Pillow puff in center
    const nx = x / 0.89;
    const pillow = Math.cos(nx * Math.PI * 0.48) * Math.cos(ny * Math.PI * 0.42) * 0.08;

    x *= widthTaper;
    z = z * Math.max(0.22, depthProfile) + Math.sign(z || 1) * pillow * (Math.abs(z) > 0.05 ? 1 : 0);

    pos.setXYZ(i, x, y, z);
  }
  bodyGeo.computeVertexNormals();

  const sideMat = new THREE.MeshStandardMaterial({
    color: 0x110e0d,
    roughness: 0.65,
    metalness: 0.16,
  });

  const frontMat = new THREE.MeshStandardMaterial({
    map: textures.albedoMap,
    roughnessMap: textures.roughnessMap,
    bumpMap: textures.bumpMap,
    bumpScale: 0.008,
    roughness: 0.85,
    metalness: 0.32,
    envMapIntensity: 1.15,
  });

  const bodyMesh = new THREE.Mesh(bodyGeo, [
    sideMat,
    sideMat,
    sideMat,
    sideMat,
    frontMat,
    frontMat,
  ]);
  bodyMesh.name = 'Pouch_Body';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  pouchGroup.add(bodyMesh);

  // 2. Brushed Metallic Gold Hardware Material
  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xc9a34a,
    metalness: 0.92,
    roughness: 0.2,
    anisotropy: 0.8,
    clearcoat: 0.4,
    envMapIntensity: 1.4,
  });

  const obsidianSealMat = new THREE.MeshStandardMaterial({
    color: 0x0c0b0a,
    roughness: 0.42,
    metalness: 0.35,
  });

  // 3. Top Heat-Seal Crimp Header Bar
  const topSealGeo = new THREE.BoxGeometry(1.72, 0.16, 0.08);
  const topSealMesh = new THREE.Mesh(topSealGeo, obsidianSealMat);
  topSealMesh.name = 'Pouch_Top_Crimp';
  topSealMesh.position.set(0, 1.29, 0);
  topSealMesh.castShadow = true;
  pouchGroup.add(topSealMesh);

  // 4. Gold Resealable Zip Line
  const zipGeo = new THREE.BoxGeometry(1.66, 0.022, 0.12);
  const zipMesh = new THREE.Mesh(zipGeo, goldTrimMat);
  zipMesh.name = 'Pouch_Gold_Zipper';
  zipMesh.position.set(0, 1.14, 0);
  pouchGroup.add(zipMesh);

  // 5. Left & Right Fin Edge Seams
  const finGeo = new THREE.BoxGeometry(0.035, 2.42, 0.05);
  const leftFin = new THREE.Mesh(finGeo, goldTrimMat);
  leftFin.name = 'Pouch_Fin_Left';
  leftFin.position.set(-0.88, -0.01, 0);
  pouchGroup.add(leftFin);

  const rightFin = new THREE.Mesh(finGeo, goldTrimMat);
  rightFin.name = 'Pouch_Fin_Right';
  rightFin.position.set(0.88, -0.01, 0);
  pouchGroup.add(rightFin);

  // 6. One-Way Degassing Aroma Valve (Precision Metallic Ring + Center Disc)
  const valveGroup = new THREE.Group();
  valveGroup.name = 'Pouch_Aroma_Valve';
  valveGroup.position.set(0.46, 0.84, 0.25);

  const valveRingGeo = new THREE.TorusGeometry(0.068, 0.012, 12, 28);
  const valveRing = new THREE.Mesh(valveRingGeo, goldTrimMat);
  valveGroup.add(valveRing);

  const valveCoreGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.022, 24);
  valveCoreGeo.rotateX(Math.PI / 2);
  const valveCore = new THREE.Mesh(valveCoreGeo, obsidianSealMat);
  valveGroup.add(valveCore);
  pouchGroup.add(valveGroup);

  // 7. Bottom Gusset Base Footing
  const baseGeo = new THREE.BoxGeometry(1.68, 0.05, 0.62);
  const baseMesh = new THREE.Mesh(baseGeo, obsidianSealMat);
  baseMesh.name = 'Pouch_Gusset_Base';
  baseMesh.position.set(0, -1.23, 0);
  baseMesh.castShadow = true;
  pouchGroup.add(baseMesh);

  return pouchGroup;
}

/**
 * Exports a composite 3D asset to binary GLB and asynchronously loads it back via GLTFLoader,
 * providing genuine optimized GLB/GLTF pipeline execution with zero external 404 risk.
 */
export async function buildAndLoadGLBAsset(
  sourceGroup: THREE.Group,
): Promise<THREE.Group> {
  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      sourceGroup,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result);
        } else {
          const json = JSON.stringify(result);
          resolve(new TextEncoder().encode(json).buffer);
        }
      },
      (error) => reject(error),
      { binary: true },
    );
  });

  const loader = new GLTFLoader();
  const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
    loader.parse(glbBuffer, '', resolve, reject);
  });

  gltf.scene.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });

  return gltf.scene;
}
