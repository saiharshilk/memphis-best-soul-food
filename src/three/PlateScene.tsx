import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import type { SceneProps } from '../components/LazyCanvas';
import { Scatter, lathe, noiseTexture, rng, scatterDisc, useFoodGeometries, useMaterials } from './kit';

export interface PlateState {
  meat: string | null;
  sides: string[];
  sweet: string | null;
}

/** Where each slot sits on the enamel plate. */
export const SIDE_SLOTS: [number, number, number][] = [
  [-0.62, 0, -0.38],
  [0.12, 0, -0.68],
  [0.72, 0, -0.12],
];
const MEAT_SLOT: [number, number, number] = [-0.18, 0, 0.45];
const SWEET_SLOT: [number, number, number] = [2.05, -0.02, 0.5];

function Drop({ children, position, reduced, k }: { children: React.ReactNode; position: [number, number, number]; reduced: boolean; k: string }) {
  const ref = useRef<THREE.Group>(null);
  const st = useRef({ y: reduced ? 0 : 1.6, v: 0, key: k });
  if (st.current.key !== k) st.current = { y: reduced ? 0 : 1.6, v: 0, key: k };
  useFrame((_, dt) => {
    const s = st.current;
    if (!ref.current) return;
    if (!reduced) {
      const d = Math.min(dt, 1 / 30);
      const force = -170 * s.y - 14 * s.v; // soft spring
      s.v += force * d;
      s.y += s.v * d;
      if (Math.abs(s.y) < 0.0005 && Math.abs(s.v) < 0.005) s.y = 0;
    }
    ref.current.position.set(position[0], position[1] + s.y, position[2]);
  });
  return (
    <group ref={ref} position={[position[0], position[1] + st.current.y, position[2]]}>
      {children}
    </group>
  );
}

function Food({ id }: { id: string }) {
  const m = useMaterials();
  const g = useFoodGeometries();
  const r = useMemo(() => rng(id.length * 31 + id.charCodeAt(0)), [id]);
  switch (id) {
    case 'collards':
      return (
        <>
          <Scatter geometry={g.leaf} material={m.collard} items={scatterDisc(42, 0.3, 0.06, 3, [0.9, 1.3], 0.12)} />
          <Scatter geometry={g.leaf} material={m.collardDark} items={scatterDisc(20, 0.26, 0.12, 4, [0.9, 1.2], 0.08)} />
        </>
      );
    case 'black-eyed-peas': {
      const peas = scatterDisc(110, 0.28, 0.05, 5, [1.1, 1.3], 0.1);
      return (
        <>
          <Scatter geometry={g.pea} material={m.pea} items={peas} />
          <Scatter geometry={g.eye} material={m.peaEye} items={peas.map((p) => ({ p: [p.p[0], p.p[1] + 0.033, p.p[2]] as [number, number, number] }))} />
        </>
      );
    }
    case 'cabbage':
      return <Scatter geometry={g.leaf} material={m.cabbage} items={scatterDisc(40, 0.3, 0.07, 6, [1, 1.4], 0.12)} />;
    case 'green-beans':
      return (
        <Scatter
          geometry={g.bean}
          material={m.bean}
          items={scatterDisc(34, 0.26, 0.06, 7, [1, 1.2], 0.08).map((x) => ({ ...x, r: [Math.PI / 2 + (x.r![0] ?? 0) * 0.3, x.r![1], 0] as [number, number, number] }))}
        />
      );
    case 'candied-yams':
      return (
        <>
          <mesh position={[0, 0.03, 0]} material={m.syrup}>
            <cylinderGeometry args={[0.3, 0.3, 0.02, 24]} />
          </mesh>
          <Scatter geometry={g.yam} material={m.yam} items={scatterDisc(16, 0.24, 0.1, 8, [1.1, 1.5], 0.06)} />
        </>
      );
    case 'neck-bones':
      return (
        <>
          {Array.from({ length: 5 }, (_, i) => {
            const a = (i / 5) * Math.PI * 2 + r();
            return (
              <group key={i} position={[Math.cos(a) * 0.22, 0.09, Math.sin(a) * 0.18]} rotation={[r() * 0.5, a, r() * 0.4]}>
                <mesh material={m.meat}>
                  <dodecahedronGeometry args={[0.12, 1]} />
                </mesh>
                <mesh material={m.bone} position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.26, 8]} />
                </mesh>
              </group>
            );
          })}
          <mesh position={[0, 0.03, 0]} material={m.gravy}>
            <cylinderGeometry args={[0.38, 0.38, 0.02, 24]} />
          </mesh>
        </>
      );
    case 'ham-hocks':
      return (
        <>
          {[-0.16, 0.17].map((x, i) => (
            <group key={i} position={[x, 0.12, i ? -0.08 : 0.06]} rotation={[Math.PI / 2 - 0.3, 0, 0.3 * (i ? 1 : -1)]}>
              <mesh material={m.meat}>
                <cylinderGeometry args={[0.15, 0.17, 0.2, 16]} />
              </mesh>
              <mesh material={m.bone}>
                <cylinderGeometry args={[0.045, 0.045, 0.22, 10]} />
              </mesh>
            </group>
          ))}
        </>
      );
    case 'turkey-legs':
      return (
        <group position={[0, 0.13, 0]} rotation={[0, 0.6, Math.PI / 2 - 0.15]}>
          <mesh material={m.pork} position={[0, 0.05, 0]}>
            <capsuleGeometry args={[0.15, 0.25, 6, 14]} />
          </mesh>
          <mesh material={m.bone} position={[0, -0.32, 0]}>
            <cylinderGeometry args={[0.035, 0.04, 0.25, 10]} />
          </mesh>
          <mesh material={m.bone} position={[0, -0.46, 0]}>
            <sphereGeometry args={[0.06, 10, 8]} />
          </mesh>
        </group>
      );
    case 'pork-chops':
      return (
        <>
          <mesh material={m.pork} position={[0, 0.06, 0]} scale={[1.25, 0.3, 0.85]}>
            <sphereGeometry args={[0.3, 20, 12]} />
          </mesh>
          <mesh material={m.gravy} position={[0, 0.1, 0]} scale={[1.3, 0.18, 0.9]}>
            <sphereGeometry args={[0.3, 20, 12]} />
          </mesh>
        </>
      );
    case 'banana-pudding':
      return (
        <>
          <mesh material={m.custard} position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.32, 0.3, 0.12, 24]} />
          </mesh>
          <mesh material={m.cream} position={[0, 0.25, 0]} scale={[1, 0.45, 1]}>
            <sphereGeometry args={[0.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} material={m.wafer} position={[Math.cos(i * 2.1) * 0.18, 0.32, Math.sin(i * 2.1) * 0.18]} rotation={[0.6, i, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.02, 14]} />
            </mesh>
          ))}
        </>
      );
    case 'peach-cobbler':
      return (
        <>
          <mesh material={m.peach} position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.31, 0.29, 0.1, 24]} />
          </mesh>
          <mesh material={m.cobbler} position={[0, 0.24, 0]} scale={[1, 0.35, 1]}>
            <dodecahedronGeometry args={[0.3, 1]} />
          </mesh>
        </>
      );
    case 'cookies':
      return (
        <>
          {[0, 1, 2].map((i) => (
            <mesh key={i} material={m.cookie} position={[(i - 1) * 0.04, 0.14 + i * 0.05, (i - 1) * 0.03]} rotation={[0.05 * i, i, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.045, 22]} />
            </mesh>
          ))}
        </>
      );
    default:
      return null;
  }
}

function Plate({ reduced, children }: { reduced: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const plate = useMemo(
    () =>
      lathe([
        [0, 0],
        [1.05, 0],
        [1.12, 0.04],
        [1.42, 0.14],
        [1.48, 0.16],
        [1.47, 0.18],
        [1.4, 0.17],
        [1.1, 0.08],
        [0, 0.05],
      ], 64),
    [],
  );
  const rim = useMemo(() => new THREE.TorusGeometry(1.475, 0.022, 8, 80), []);
  const enamel = useMemo(
    () => {
      const map = noiseTexture('#f4efe4', '#2b4c6f', 260, 256, 12);
      map.repeat.set(6, 1);
      return new THREE.MeshPhysicalMaterial({ map, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
    },
    [],
  );
  const cobalt = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#2b4c6f', roughness: 0.2, clearcoat: 1 }), []);
  useFrame((_, dt) => {
    if (!reduced && ref.current) ref.current.rotation.y += dt * 0.06;
  });
  return (
    <group ref={ref}>
      <mesh geometry={plate} material={enamel} castShadow receiveShadow />
      <mesh geometry={rim} material={cobalt} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.17, 0]} />
      {children}
    </group>
  );
}

function Bowl() {
  const geo = useMemo(
    () =>
      lathe([
        [0, 0],
        [0.26, 0],
        [0.4, 0.2],
        [0.42, 0.22],
        [0.38, 0.22],
        [0.24, 0.04],
        [0, 0.04],
      ], 40),
    [],
  );
  const mat = useMemo(() => {
    const map = noiseTexture('#f4efe4', '#2b4c6f', 120, 128, 13);
    map.repeat.set(4, 1);
    return new THREE.MeshPhysicalMaterial({ map, roughness: 0.25, clearcoat: 1 });
  }, []);
  return <mesh geometry={geo} material={mat} castShadow />;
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

export default function PlateScene({ active, onReady, plate, reduced, capture }: SceneProps & { plate: PlateState; reduced: boolean; capture?: boolean }) {
  return (
    <Canvas
      dpr={[1, capture ? 2 : 1.75]}
      frameloop={active && !reduced ? 'always' : 'demand'}
      camera={{ fov: 30, position: [0.5, 4.6, 5.2] }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: !!capture }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0.4, 0, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <ambientLight intensity={0.5} color="#fff1dc" />
      <directionalLight position={[-3, 6, 3]} intensity={2.4} color="#FFC98A" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.5} color="#ffe6c4" position={[-3, 4, 2]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[3, 3, 3]} scale={[2, 2, 1]} />
      </Environment>
      <group position={[-0.25, 0, 0]}>
        <Plate reduced={reduced}>
          {plate.meat && (
            <Drop position={MEAT_SLOT} reduced={reduced} k={plate.meat}>
              <Food id={plate.meat} />
            </Drop>
          )}
          {plate.sides.map((s, i) => (
            <Drop key={s} position={SIDE_SLOTS[i]} reduced={reduced} k={s + i}>
              <Food id={s} />
            </Drop>
          ))}
        </Plate>
        <group position={SWEET_SLOT}>
          <Bowl />
          {plate.sweet && (
            <Drop position={[0, 0, 0]} reduced={reduced} k={plate.sweet}>
              <Food id={plate.sweet} />
            </Drop>
          )}
        </group>
      </group>
      <ContactShadows position={[0, -0.01, 0]} opacity={0.35} scale={8} blur={2.4} far={2} frames={capture ? 1 : Infinity} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}
