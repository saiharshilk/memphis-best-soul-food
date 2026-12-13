import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { MeshTransmissionMaterial } from '@react-three/drei';

/* ── Tiny seeded RNG so scenes look the same every load (and in posters) ── */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* ── Canvas textures ───────────────────────────────────── */
export function noiseTexture(base: string, spots: string, count = 900, size = 128, seed = 3) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    g.fillStyle = spots;
    g.globalAlpha = 0.15 + r() * 0.5;
    const s = r() * 2.2 + 0.4;
    g.beginPath();
    g.arc(r() * size, r() * size, s, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function quiltTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const cols = ['#B5563A', '#2B4C6F', '#E8B84A', '#2F5D3A', '#F8F1E4', '#D9642B', '#B8282E'];
  const r = rng(11);
  const n = 4;
  const s = 256 / n;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = cols[Math.floor(r() * cols.length)];
      const b = cols[Math.floor(r() * cols.length)];
      g.fillStyle = a;
      g.fillRect(x * s, y * s, s, s);
      g.fillStyle = b;
      g.beginPath();
      if ((x + y) % 2) {
        g.moveTo(x * s, y * s);
        g.lineTo(x * s + s, y * s);
        g.lineTo(x * s, y * s + s);
      } else {
        // log-cabin center
        g.rect(x * s + s * 0.3, y * s + s * 0.3, s * 0.4, s * 0.4);
      }
      g.fill();
      g.strokeStyle = 'rgba(248,241,228,.6)';
      g.setLineDash([4, 4]);
      g.strokeRect(x * s + 2, y * s + 2, s - 4, s - 4);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function boardTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c9a26b';
  g.fillRect(0, 0, 512, 384);
  g.filter = 'blur(2px)';
  g.fillStyle = '#1b1712';
  g.font = '64px "Permanent Marker", cursive';
  g.fillText('TODAY:', 34, 92);
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.strokeStyle = '#1b1712';
  const r = rng(5);
  for (let i = 0; i < 4; i++) {
    const y = 150 + i * 56;
    g.beginPath();
    g.moveTo(40, y);
    let x = 40;
    while (x < 300 + r() * 160) {
      x += 18;
      g.lineTo(x, y + (r() - 0.5) * 12);
    }
    g.stroke();
  }
  g.strokeStyle = '#B8282E';
  g.beginPath();
  g.ellipse(410, 90, 60, 38, -0.2, 0, Math.PI * 2);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function softDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.25)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/* ── Instanced scatter helper ──────────────────────────── */
type Xf = { p: [number, number, number]; r?: [number, number, number]; s?: [number, number, number] };
export function Scatter({
  geometry,
  material,
  items,
  castShadow,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: Xf[];
  castShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    items.forEach((it, i) => {
      m.position.set(...it.p);
      m.rotation.set(...(it.r ?? [0, 0, 0]));
      m.scale.set(...(it.s ?? [1, 1, 1]));
      m.updateMatrix();
      ref.current!.setMatrixAt(i, m.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={castShadow} />;
}

/* ── Materials ─────────────────────────────────────────── */
let matCache: ReturnType<typeof makeMaterials> | null = null;
export function useMaterials() {
  return useMemo(() => (matCache ??= makeMaterials()), []);
}
function makeMaterials() {
  {
    const crumb = noiseTexture('#e0a94a', '#a0662a', 700, 128, 9);
    return {
      steel: new THREE.MeshStandardMaterial({ color: '#d7dadc', metalness: 0.85, roughness: 0.3 }),
      steelDark: new THREE.MeshStandardMaterial({ color: '#8d9296', metalness: 1, roughness: 0.4 }),
      iron: new THREE.MeshPhysicalMaterial({ color: '#1d1916', metalness: 0.65, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.35 }),
      cornbread: new THREE.MeshStandardMaterial({ map: crumb, roughness: 0.85 }),
      collard: new THREE.MeshStandardMaterial({ color: '#2a5a2f', roughness: 0.55, side: THREE.DoubleSide }),
      collardDark: new THREE.MeshStandardMaterial({ color: '#1c4224', roughness: 0.55, side: THREE.DoubleSide }),
      cabbage: new THREE.MeshStandardMaterial({ color: '#b9cf8c', roughness: 0.6, side: THREE.DoubleSide }),
      yam: new THREE.MeshPhysicalMaterial({ color: '#d9642b', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06, emissive: '#5a1a00', emissiveIntensity: 0.15 }),
      syrup: new THREE.MeshPhysicalMaterial({ color: '#a8400f', roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }),
      pea: new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.6 }),
      peaEye: new THREE.MeshStandardMaterial({ color: '#1f1b18', roughness: 0.8 }),
      broth: new THREE.MeshStandardMaterial({ color: '#3d3a1c', roughness: 0.25 }),
      wafer: new THREE.MeshStandardMaterial({ color: '#c58a45', roughness: 0.8 }),
      custard: new THREE.MeshStandardMaterial({ color: '#f1d27a', roughness: 0.5 }),
      banana: new THREE.MeshStandardMaterial({ color: '#f6e7a8', roughness: 0.6 }),
      cream: new THREE.MeshStandardMaterial({ color: '#fbf6ea', roughness: 0.7 }),
      tea: new THREE.MeshPhysicalMaterial({ color: '#b0561a', roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 }),
      ice: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, transparent: true, opacity: 0.45 }),
      lemon: new THREE.MeshStandardMaterial({ color: '#f2d43a', roughness: 0.5 }),
      lemonPith: new THREE.MeshStandardMaterial({ color: '#fbf3c4', roughness: 0.7 }),
      wood: new THREE.MeshStandardMaterial({ color: '#6b4527', roughness: 0.75 }),
      woodDark: new THREE.MeshStandardMaterial({ color: '#4a2f1c', roughness: 0.8 }),
      wall: new THREE.MeshStandardMaterial({ color: '#e6cfa8', roughness: 0.95 }),
      radio: new THREE.MeshStandardMaterial({ color: '#2b4c6f', roughness: 0.45, metalness: 0.1 }),
      radioCream: new THREE.MeshStandardMaterial({ color: '#efe3cc', roughness: 0.5 }),
      gingham: new THREE.MeshStandardMaterial({ color: '#b8282e', roughness: 0.8 }),
      pork: new THREE.MeshStandardMaterial({ color: '#9a5a32', roughness: 0.55 }),
      gravy: new THREE.MeshPhysicalMaterial({ color: '#6e3f1e', roughness: 0.25, clearcoat: 0.8 }),
      meat: new THREE.MeshStandardMaterial({ color: '#7d4527', roughness: 0.5 }),
      bone: new THREE.MeshStandardMaterial({ color: '#efe2c8', roughness: 0.6 }),
      cobbler: new THREE.MeshStandardMaterial({ color: '#d79a4c', roughness: 0.8 }),
      peach: new THREE.MeshPhysicalMaterial({ color: '#e8873a', roughness: 0.3, clearcoat: 0.8 }),
      cookie: new THREE.MeshStandardMaterial({ map: noiseTexture('#c98d4b', '#3b220f', 160, 128, 4), roughness: 0.8 }),
      bean: new THREE.MeshStandardMaterial({ color: '#4f8a3a', roughness: 0.5 }),
    };
  }
}

/* ── Geometry helpers ──────────────────────────────────── */
export function lathe(points: [number, number][], segments = 40) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments);
}

export function Glass({ mobile, color = '#ffffff', thickness = 0.12 }: { mobile: boolean; color?: string; thickness?: number }) {
  if (mobile) return <meshPhysicalMaterial color={color} roughness={0.08} transparent opacity={0.28} metalness={0} side={THREE.DoubleSide} depthWrite={false} />;
  return (
    <MeshTransmissionMaterial
      color={color}
      thickness={thickness}
      roughness={0.05}
      transmission={1}
      ior={1.4}
      chromaticAberration={0.02}
      backside={false}
      samples={4}
      resolution={512}
    />
  );
}

/* ── Food pieces (shared by hero + plate) ──────────────── */
export function useFoodGeometries() {
  return useMemo(() => {
    const leaf = new THREE.SphereGeometry(0.1, 7, 5);
    leaf.scale(1.6, 0.25, 1);
    const yam = new THREE.DodecahedronGeometry(0.075, 0);
    const pea = new THREE.SphereGeometry(0.03, 6, 4);
    const eye = new THREE.SphereGeometry(0.011, 5, 3);
    const bean = new THREE.CapsuleGeometry(0.018, 0.16, 2, 6);
    return { leaf, yam, pea, eye, bean };
  }, []);
}

/** Generates scattered transforms inside a w×d rectangle centred on the origin. */
export function scatter(n: number, w: number, d: number, y: number, seed: number, scale: [number, number] = [0.8, 1.2], jitterY = 0.04): Xf[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const s = scale[0] + r() * (scale[1] - scale[0]);
    return {
      p: [(r() - 0.5) * w, y + r() * jitterY, (r() - 0.5) * d] as [number, number, number],
      r: [(r() - 0.5) * 0.9, r() * Math.PI * 2, (r() - 0.5) * 0.9] as [number, number, number],
      s: [s, s, s] as [number, number, number],
    };
  });
}

/** Scatter inside a circle of radius rad. */
export function scatterDisc(n: number, rad: number, y: number, seed: number, scale: [number, number] = [0.8, 1.2], jitterY = 0.04): Xf[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * rad;
    const s = scale[0] + r() * (scale[1] - scale[0]);
    return {
      p: [Math.cos(a) * d, y + r() * jitterY * (1 - d / rad + 0.3), Math.sin(a) * d] as [number, number, number],
      r: [(r() - 0.5) * 0.9, r() * Math.PI * 2, (r() - 0.5) * 0.9] as [number, number, number],
      s: [s, s, s] as [number, number, number],
    };
  });
}
