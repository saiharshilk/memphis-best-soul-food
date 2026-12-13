import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import type { SceneProps } from '../components/LazyCanvas';

export const TRACKS = ['Side A · Meats', 'Side B · Sides', 'Bonus · Desserts'] as const;

/** The original center label, drawn to a canvas. */
function labelTexture(track: number) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  const colors = ['#D9642B', '#2F5D3A', '#B5563A'];
  g.fillStyle = colors[track];
  g.beginPath();
  g.arc(256, 256, 256, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#E8B84A';
  g.beginPath();
  g.arc(256, 256, 236, 0, Math.PI * 2);
  g.lineWidth = 6;
  g.strokeStyle = '#F8F1E4';
  g.stroke();
  g.fillStyle = '#F8F1E4';
  g.textAlign = 'center';
  // arched top text
  const arc = (text: string, r: number, start: number, dir: 1 | -1, font: string) => {
    g.font = font;
    const total = text.split('').reduce((s, ch) => s + g.measureText(ch).width, 0);
    let a = start - (dir * total) / r / 2;
    for (const ch of text) {
      const w = g.measureText(ch).width;
      a += (dir * w) / r / 2;
      g.save();
      g.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r);
      g.rotate(a + (dir * Math.PI) / 2);
      g.fillText(ch, 0, 0);
      g.restore();
      a += (dir * w) / r / 2;
    }
  };
  arc('MEMPHIS BEST', 190, -Math.PI / 2, 1, '54px "Alfa Slab One", serif');
  arc('SOUL FOOD', 200, Math.PI / 2, -1, '54px "Alfa Slab One", serif');
  g.font = 'italic 30px "Fraunces Variable", serif';
  g.fillText(['Side A: Meats', 'Side B: Sides', 'Bonus: Desserts'][track], 256, 196);
  g.font = '600 22px "Source Sans 3 Variable", sans-serif';
  g.fillText('45 RPM', 256, 340);
  g.fillStyle = '#1F1B18';
  g.beginPath();
  g.arc(256, 256, 18, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function grooveTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#141110';
  g.fillRect(0, 0, 512, 512);
  for (let r = 110; r < 256; r += 2.5) {
    g.strokeStyle = r % 5 < 2.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.3)';
    g.beginPath();
    g.arc(256, 256, r, 0, Math.PI * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Record({ track, spinning, reduced }: { track: number; spinning: boolean; reduced: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const drop = useRef(reduced ? 0 : 1.2);
  const labels = useMemo(() => [0, 1, 2].map(labelTexture), []);
  const grooves = useMemo(() => grooveTexture(), []);
  const last = useRef(track);
  const flip = useRef(0);
  useFrame((_, dt) => {
    if (!ref.current) return;
    if (last.current !== track) {
      last.current = track;
      flip.current = reduced ? 0 : Math.PI * 2;
    }
    drop.current += (0 - drop.current) * Math.min(1, dt * 6);
    flip.current += (0 - flip.current) * Math.min(1, dt * 5);
    ref.current.position.y = 0.32 + drop.current;
    ref.current.rotation.x = 0;
    ref.current.rotation.z = Math.sin(flip.current) * 0.15;
    if (spinning) ref.current.rotation.y -= dt * (45 / 60) * Math.PI * 2 * 0.5;
    else ref.current.rotation.y -= flip.current * dt * 2;
  });
  return (
    <group ref={ref}>
      <mesh>
        <cylinderGeometry args={[1.5, 1.5, 0.03, 72]} />
        <meshPhysicalMaterial attach="material-0" color="#121010" roughness={0.3} clearcoat={1} />
        <meshPhysicalMaterial attach="material-1" map={grooves} roughness={0.32} clearcoat={1} clearcoatRoughness={0.15} />
        <meshPhysicalMaterial attach="material-2" map={grooves} roughness={0.32} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.62, 48]} />
        <meshStandardMaterial map={labels[track]} roughness={0.7} />
      </mesh>
    </group>
  );
}

function Turntable({ track, spinning, reduced }: { track: number; spinning: boolean; reduced: boolean }) {
  const arm = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!arm.current) return;
    const target = -0.32 - track * 0.08;
    arm.current.rotation.y += (target - arm.current.rotation.y) * (reduced ? 1 : Math.min(1, dt * 4));
  });
  return (
    <group>
      <RoundedBox args={[4.2, 0.28, 3.5]} radius={0.08} position={[0.3, 0, 0]}>
        <meshStandardMaterial color="#6b4527" roughness={0.6} />
      </RoundedBox>
      <mesh position={[0, 0.17, 0]}>
        <cylinderGeometry args={[1.55, 1.55, 0.06, 64]} />
        <meshStandardMaterial color="#c9ccce" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 12]} />
        <meshStandardMaterial color="#c9ccce" metalness={1} roughness={0.2} />
      </mesh>
      {/* tonearm */}
      <group position={[1.95, 0.25, -1.1]} ref={arm} rotation={[0, -0.32, 0]}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.18, 0.18, 24]} />
          <meshStandardMaterial color="#c9ccce" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[-0.05, 0.14, 0.95]} rotation={[Math.PI / 2, 0, 0.12]}>
          <cylinderGeometry args={[0.025, 0.025, 1.9, 10]} />
          <meshStandardMaterial color="#e8e6e2" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[-0.18, 0.1, 1.9]}>
          <boxGeometry args={[0.14, 0.08, 0.24]} />
          <meshStandardMaterial color="#1f1b18" />
        </mesh>
      </group>
      <mesh position={[1.95, 0.16, 1.3]}>
        <cylinderGeometry args={[0.12, 0.12, 0.08, 20]} />
        <meshStandardMaterial color="#B8282E" roughness={0.4} />
      </mesh>
      <Record track={track} spinning={spinning} reduced={reduced} />
    </group>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => requestAnimationFrame(onReady));
  });
  return null;
}

export default function RecordScene({ active, onReady, track, reduced, capture }: SceneProps & { track: number; reduced: boolean; capture?: boolean }) {
  return (
    <Canvas
      dpr={[1, capture ? 2 : 1.75]}
      frameloop={active && !reduced ? 'always' : 'demand'}
      camera={{ fov: 30, position: [0.3, 7.4, 6.2] }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: !!capture }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0.25, 0, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <ambientLight intensity={0.6} color="#fff1dc" />
      <directionalLight position={[-3, 6, 2]} intensity={2.2} color="#FFC98A" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={3} color="#ffe6c4" position={[-2, 4, 1]} scale={[3, 1, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffffff" position={[3, 3, 2]} scale={[2, 2, 1]} />
      </Environment>
      <Turntable track={track} spinning={!reduced && active} reduced={reduced} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
