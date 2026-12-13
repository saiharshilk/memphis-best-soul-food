import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Html, RoundedBox } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import type { SceneProps } from '../components/LazyCanvas';
import { Glass, Scatter, boardTexture, lathe, quiltTexture, scatter, softDotTexture, useFoodGeometries, useMaterials, rng } from './kit';

import { tilt } from './tiltStore';

interface HeroProps {
  mobile: boolean;
  reduced: boolean;
  capture?: boolean;
}

function Label({ text }: { text: string }) {
  return (
    <Html center position={[0, 0.42, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
      <span
        style={{
          whiteSpace: 'nowrap',
          background: '#1F1B18',
          color: '#F8F1E4',
          font: '600 14px "Source Sans 3 Variable", sans-serif',
          padding: '4px 10px',
          borderRadius: 999,
          border: '2px solid #E8B84A',
        }}
      >
        {text}
      </span>
    </Html>
  );
}

function Hoverable({ name, children, position }: { name: string; children: React.ReactNode; position: [number, number, number] }) {
  const [hover, setHover] = useState(false);
  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = 'default';
      }}
      onPointerOut={() => setHover(false)}
    >
      {children}
      {hover && <Label text={name} />}
    </group>
  );
}

function Steam({ reduced, count = 7, spread = 0.5 }: { reduced: boolean; count?: number; spread?: number }) {
  const tex = useMemo(() => softDotTexture(), []);
  const refs = useRef<THREE.Sprite[]>([]);
  const seeds = useMemo(() => {
    const r = rng(count * 7);
    return Array.from({ length: count }, () => ({ x: (r() - 0.5) * spread, z: (r() - 0.5) * spread * 0.6, o: r(), s: 0.6 + r() * 0.5 }));
  }, [count, spread]);
  useFrame(({ clock }) => {
    if (reduced) return;
    const t = clock.elapsedTime;
    refs.current.forEach((sp, i) => {
      if (!sp) return;
      const k = (t * 0.22 + seeds[i].o) % 1;
      sp.position.y = k * 1.3;
      sp.position.x = seeds[i].x + Math.sin(t * 0.8 + i) * 0.08 * k;
      const sc = (0.15 + k * 0.45) * seeds[i].s;
      sp.scale.set(sc, sc, sc);
      (sp.material as THREE.SpriteMaterial).opacity = Math.sin(k * Math.PI) * 0.22;
    });
  });
  return (
    <group>
      {seeds.map((s, i) => (
        <sprite key={i} ref={(el) => void (el && (refs.current[i] = el))} position={[s.x, 0.15 + s.o * 0.5, s.z]} scale={0.3}>
          <spriteMaterial map={tex} transparent opacity={0.12} depthWrite={false} color="#fff6ea" />
        </sprite>
      ))}
    </group>
  );
}

function SteamTable({ reduced }: { reduced: boolean }) {
  const m = useMaterials();
  const g = useFoodGeometries();
  const pan = useMemo(() => {
    // open-top hotel pan: lathe would be round, so build a box with an inset dark top
    return new THREE.BoxGeometry(0.92, 0.2, 0.62);
  }, []);
  const panXs = [-1.5, -0.5, 0.5, 1.5];
  const panItems = useMemo(() => panXs.map((x) => ({ p: [x, 0.02, 0] as [number, number, number] })), []);

  const greens = useMemo(() => scatter(150, 0.78, 0.5, 0.1, 21, [0.7, 1.15], 0.08), []);
  const greensDark = useMemo(() => scatter(70, 0.78, 0.5, 0.14, 22, [0.7, 1.1], 0.06), []);
  const yams = useMemo(() => scatter(46, 0.76, 0.48, 0.1, 31, [0.85, 1.35], 0.07), []);
  const peas = useMemo(() => scatter(260, 0.78, 0.5, 0.1, 41, [0.9, 1.1], 0.05), []);
  const eyes = useMemo(() => peas.map((p) => ({ p: [p.p[0], p.p[1] + 0.026 * (p.s?.[1] ?? 1), p.p[2]] as [number, number, number] })), [peas]);
  const cabbage = useMemo(() => scatter(70, 0.76, 0.48, 0.12, 51, [0.9, 1.3], 0.08), []);

  return (
    <group position={[0, -0.35, 0]}>
      {/* counter + table body */}
      <mesh position={[0, -0.45, 0]} material={m.steel} receiveShadow>
        <boxGeometry args={[4.3, 0.9, 1.05]} />
      </mesh>
      <mesh position={[0, -0.45, 0.53]} material={m.wood}>
        <boxGeometry args={[4.36, 0.16, 0.06]} />
      </mesh>
      <mesh position={[0, 0.01, 0]} material={m.steel} receiveShadow>
        <boxGeometry args={[4.3, 0.04, 1.05]} />
      </mesh>
      {/* sneeze guard bar */}
      <mesh position={[0, 0.85, -0.48]} material={m.steel}>
        <boxGeometry args={[4.3, 0.04, 0.04]} />
      </mesh>
      {[-2.1, 2.1].map((x) => (
        <mesh key={x} position={[x, 0.43, -0.48]} material={m.steel}>
          <cylinderGeometry args={[0.025, 0.025, 0.84, 8]} />
        </mesh>
      ))}
      <Scatter geometry={pan} material={m.steel} items={panItems} />

      <Hoverable name="Collard greens" position={[-1.5, 0, 0]}>
        <mesh position={[0, 0.1, 0]} material={m.broth}>
          <boxGeometry args={[0.84, 0.02, 0.54]} />
        </mesh>
        <Scatter geometry={g.leaf} material={m.collard} items={greens} />
        <Scatter geometry={g.leaf} material={m.collardDark} items={greensDark} />
        <group position={[0, 0.1, 0]}>
          <Steam reduced={reduced} />
        </group>
      </Hoverable>

      <Hoverable name="Candied yams" position={[-0.5, 0, 0]}>
        <mesh position={[0, 0.1, 0]} material={m.syrup}>
          <boxGeometry args={[0.84, 0.03, 0.54]} />
        </mesh>
        <Scatter geometry={g.yam} material={m.yam} items={yams} />
        <group position={[0, 0.1, 0]}>
          <Steam reduced={reduced} count={6} />
        </group>
      </Hoverable>

      <Hoverable name="Black-eyed peas" position={[0.5, 0, 0]}>
        <mesh position={[0, 0.09, 0]} material={m.broth}>
          <boxGeometry args={[0.84, 0.02, 0.54]} />
        </mesh>
        <Scatter geometry={g.pea} material={m.pea} items={peas} />
        <Scatter geometry={g.eye} material={m.peaEye} items={eyes} />
        <group position={[0, 0.1, 0]}>
          <Steam reduced={reduced} count={6} />
        </group>
      </Hoverable>

      <Hoverable name="Cabbage" position={[1.5, 0, 0]}>
        <Scatter geometry={g.leaf} material={m.cabbage} items={cabbage} />
        <group position={[0, 0.1, 0]}>
          <Steam reduced={reduced} count={6} />
        </group>
      </Hoverable>
    </group>
  );
}

function Skillet() {
  const m = useMaterials();
  const body = useMemo(
    () =>
      lathe([
        [0, 0],
        [0.62, 0],
        [0.68, 0.02],
        [0.72, 0.16],
        [0.76, 0.2],
        [0.7, 0.2],
        [0.66, 0.06],
        [0, 0.05],
      ], 48),
    [],
  );
  const wedges = useMemo(() => Array.from({ length: 6 }, (_, i) => i), []);
  return (
    <Hoverable name="Cornbread in cast iron" position={[-2.35, -0.3, 1.15]}>
      <group rotation={[0, 0.5, 0]}>
        <mesh geometry={body} material={m.iron} castShadow receiveShadow />
        <mesh position={[0.98, 0.15, 0]} rotation={[0, 0, Math.PI / 2 - 0.12]} material={m.iron}>
          <cylinderGeometry args={[0.06, 0.07, 0.5, 12]} />
        </mesh>
        {wedges.map((i) => (
          <mesh key={i} position={[Math.cos((i + 0.5) * (Math.PI / 3)) * 0.02, 0.12, Math.sin((i + 0.5) * (Math.PI / 3)) * 0.02]} material={m.cornbread} castShadow>
            <cylinderGeometry args={[0.63, 0.63, 0.13, 10, 1, false, i * (Math.PI / 3) + 0.02, Math.PI / 3 - 0.04]} />
          </mesh>
        ))}
      </group>
    </Hoverable>
  );
}

function BananaPudding({ mobile }: { mobile: boolean }) {
  const m = useMaterials();
  const slices = useMemo(() => {
    const r = rng(77);
    return Array.from({ length: 22 }, () => ({
      p: [(r() - 0.5) * 0.78, 0.21 + (r() > 0.5 ? 0.16 : 0), (r() - 0.5) * 0.5] as [number, number, number],
      r: [Math.PI / 2 + (r() - 0.5) * 0.4, 0, r()] as [number, number, number],
    }));
  }, []);
  const sliceGeo = useMemo(() => new THREE.CylinderGeometry(0.07, 0.07, 0.025, 14), []);
  const dollops = useMemo(() => {
    const r = rng(78);
    return Array.from({ length: 14 }, () => ({
      p: [(r() - 0.5) * 0.72, 0.5, (r() - 0.5) * 0.44] as [number, number, number],
      s: [1, 0.55 + r() * 0.3, 1] as [number, number, number],
    }));
  }, []);
  const dollopGeo = useMemo(() => new THREE.SphereGeometry(0.11, 12, 8), []);
  return (
    <Hoverable name="Banana pudding" position={[1.75, -0.3, 1.25]}>
      <group rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.98, 0.6, 0.68]} />
          <Glass mobile={mobile} />
        </mesh>
        {/* layers, visible through the glass wall */}
        <mesh position={[0, 0.08, 0]} material={m.wafer}>
          <boxGeometry args={[0.9, 0.08, 0.6]} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={m.custard}>
          <boxGeometry args={[0.9, 0.14, 0.6]} />
        </mesh>
        <mesh position={[0, 0.3, 0]} material={m.wafer}>
          <boxGeometry args={[0.9, 0.05, 0.6]} />
        </mesh>
        <mesh position={[0, 0.39, 0]} material={m.custard}>
          <boxGeometry args={[0.9, 0.13, 0.6]} />
        </mesh>
        <Scatter geometry={sliceGeo} material={m.banana} items={slices} />
        <mesh position={[0, 0.47, 0]} material={m.cream}>
          <boxGeometry args={[0.9, 0.06, 0.6]} />
        </mesh>
        <Scatter geometry={dollopGeo} material={m.cream} items={dollops} />
      </group>
    </Hoverable>
  );
}

function MasonJar({ mobile }: { mobile: boolean }) {
  const m = useMaterials();
  const jar = useMemo(
    () =>
      lathe([
        [0, 0],
        [0.27, 0],
        [0.3, 0.04],
        [0.3, 0.72],
        [0.26, 0.82],
        [0.24, 0.9],
        [0.25, 0.98],
      ], 32),
    [],
  );
  const ice = useMemo(() => {
    const r = rng(90);
    return Array.from({ length: 5 }, () => ({
      p: [(r() - 0.5) * 0.24, 0.55 + r() * 0.15, (r() - 0.5) * 0.24] as [number, number, number],
      r: [r(), r(), r()] as [number, number, number],
    }));
  }, []);
  const iceGeo = useMemo(() => new THREE.BoxGeometry(0.13, 0.13, 0.13), []);
  return (
    <Hoverable name="Sweet tea" position={[2.7, -0.3, 0.9]}>
      <group scale={0.82}>
      <mesh geometry={jar}>
        <Glass mobile={mobile} />
      </mesh>
      <mesh position={[0, 0.36, 0]} material={m.tea}>
        <cylinderGeometry args={[0.25, 0.25, 0.62, 28]} />
      </mesh>
      <Scatter geometry={iceGeo} material={m.ice} items={ice} />
      <group position={[0.2, 0.92, 0]} rotation={[0, 0, -0.5]}>
        <mesh material={m.lemon}>
          <cylinderGeometry args={[0.16, 0.16, 0.05, 20, 1, false, 0, Math.PI]} />
        </mesh>
      </group>
      </group>
    </Hoverable>
  );
}

function BackWall({ reduced }: { reduced: boolean }) {
  const m = useMaterials();
  const board = useMemo(() => boardTexture(), []);
  const quilt = useMemo(() => quiltTexture(), []);
  const cloth = useRef<THREE.Mesh>(null);
  const base = useRef<Float32Array | null>(null);
  useFrame(({ clock }) => {
    if (reduced || !cloth.current) return;
    const geo = cloth.current.geometry as THREE.PlaneGeometry;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    if (!base.current) base.current = new Float32Array(pos.array as Float32Array);
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const x = base.current[i * 3];
      const y = base.current[i * 3 + 1];
      const drop = Math.max(0, 0.6 - y) / 1.2;
      pos.setZ(i, base.current[i * 3 + 2] + Math.sin(x * 5 + t * 1.2) * 0.03 * drop + Math.sin(y * 6 + t) * 0.015);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <group>
      <mesh position={[0, 1.2, -2.2]} material={m.wall} receiveShadow>
        <planeGeometry args={[18, 9]} />
      </mesh>
      {/* wainscot */}
      <mesh position={[0, -0.9, -2.18]} material={m.woodDark}>
        <planeGeometry args={[18, 1.6]} />
      </mesh>
      {/* specials board, blurred on purpose */}
      <mesh position={[-1.6, 1.75, -2.15]} rotation={[0, 0, 0.02]}>
        <planeGeometry args={[1.6, 1.2]} />
        <meshStandardMaterial map={board} roughness={0.95} />
      </mesh>
      {/* shelf + radio */}
      <mesh position={[1.4, 1.05, -2.0]} material={m.wood}>
        <boxGeometry args={[1.8, 0.06, 0.35]} />
      </mesh>
      <group position={[1.1, 1.3, -1.98]}>
        <RoundedBox args={[0.72, 0.42, 0.24]} radius={0.08} smoothness={3} material={m.radio} />
        <mesh position={[-0.15, 0, 0.125]} material={m.radioCream}>
          <circleGeometry args={[0.13, 24]} />
        </mesh>
        <mesh position={[0.2, 0.05, 0.125]} material={m.radioCream}>
          <planeGeometry args={[0.22, 0.12]} />
        </mesh>
        <mesh position={[0.2, -0.11, 0.13]} material={m.gingham}>
          <circleGeometry args={[0.035, 16]} />
        </mesh>
      </group>
      {/* chair with quilt */}
      <group position={[3.6, -0.4, -1.2]} rotation={[0, -0.5, 0]}>
        {[-0.35, 0.35].map((x) => (
          <mesh key={x} position={[x, 0.5, -0.3]} material={m.wood}>
            <boxGeometry args={[0.07, 2.0, 0.07]} />
          </mesh>
        ))}
        <mesh position={[0, 1.25, -0.3]} material={m.wood}>
          <boxGeometry args={[0.8, 0.12, 0.06]} />
        </mesh>
        <mesh ref={cloth} position={[0, 0.85, -0.22]}>
          <planeGeometry args={[0.95, 1.2, 18, 18]} />
          <meshStandardMaterial map={quilt} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh position={[0, -1.7, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.woodDark} receiveShadow>
        <planeGeometry args={[18, 8]} />
      </mesh>
    </group>
  );
}

function Rig({ mobile, reduced }: { mobile: boolean; reduced: boolean }) {
  const { camera, pointer, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(0, 0.05, 0), []);
  const narrow = size.width < size.height;
  const basePos = useMemo(
    () => (narrow ? new THREE.Vector3(0.2, 3.2, 11.5) : new THREE.Vector3(0, 2.8, 7.4)),
    [narrow],
  );
  useEffect(() => {
    camera.position.copy(basePos);
    camera.lookAt(target);
  }, [camera, basePos, target]);
  useFrame(() => {
    if (reduced) return;
    const px = mobile ? tilt.x : pointer.x;
    const py = mobile ? tilt.y : pointer.y;
    camera.position.x += (basePos.x + px * 0.6 - camera.position.x) * 0.05;
    camera.position.y += (basePos.y + py * 0.25 - camera.position.y) * 0.05;
    camera.lookAt(target);
  });
  return null;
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

export default function HeroScene({ active, onReady, mobile, reduced, capture }: SceneProps & HeroProps) {
  return (
    <Canvas
      dpr={[1, capture ? 2 : 1.75]}
      frameloop={active && !reduced ? 'always' : 'demand'}
      camera={{ fov: 32, near: 0.1, far: 40, position: [0, 2.3, 7.6] }}
      gl={{ antialias: !mobile, powerPreference: 'high-performance', preserveDrawingBuffer: !!capture }}
      shadows={!mobile}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={['#3a2a1e']} />
      <fog attach="fog" args={['#3a2a1e', 9, 22]} />
      <ambientLight intensity={0.35} color="#ffe2c0" />
      <directionalLight position={[-5, 6, 4]} intensity={2.6} color="#FFC98A" castShadow={!mobile} shadow-mapSize={[1024, 1024]} />
      <pointLight position={[3, 2.5, 3]} intensity={6} color="#ffd9a8" distance={12} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} color="#FFC98A" position={[-4, 3, 2]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#fff3e0" position={[4, 2, 3]} scale={[3, 2, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#d9642b" position={[0, 4, -3]} scale={2} />
      </Environment>
      <Rig mobile={mobile} reduced={reduced} />
      <BackWall reduced={reduced} />
      <SteamTable reduced={reduced} />
      <Skillet />
      <BananaPudding mobile={mobile} />
      <MasonJar mobile={mobile} />
      {!mobile && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.82} luminanceSmoothing={0.2} />
          <Vignette offset={0.3} darkness={0.55} />
        </EffectComposer>
      )}
      <Ready onReady={onReady} />
    </Canvas>
  );
}
