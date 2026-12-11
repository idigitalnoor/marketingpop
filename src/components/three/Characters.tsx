import { useFrame, type ThreeElements } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useStill } from './Stage';

/* Soft-3D toy materials and props shared by every scene. */
export const C = { yellow: '#FFE31E', sky: '#6ED4ED', pink: '#ED0E5F', navy: '#1E2A36', ivory: '#F0E7DE', ink: '#0A0A0A', white: '#FFFFFF' };

/** Soft-touch glossy plastic (clearcoat, low metalness). */
export function Gloss({ color, ...p }: { color: string } & ThreeElements['meshPhysicalMaterial']) {
  return <meshPhysicalMaterial color={color} roughness={0.3} metalness={0} clearcoat={0.7} clearcoatRoughness={0.25} {...p} /* sheen dropped: costly per pixel, barely visible on white */ />;
}
/** Matte clay. */
export function Matte({ color, ...p }: { color: string } & ThreeElements['meshStandardMaterial']) {
  return <meshStandardMaterial color={color} roughness={0.9} metalness={0} {...p} />;
}

type GroupProps = ThreeElements['group'];

/** Thick glossy ring — soft, no neon glow. */
export function NeonRing({ radius = 2, color = C.sky, tube = 0.06, speed = 0.3, ...props }: GroupProps & { radius?: number; color?: string; tube?: number; speed?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const still = useStill();
  useFrame((_, d) => { if (ref.current && !still) ref.current.rotation.z += d * speed; });
  return (
    <group {...props}>
      <mesh ref={ref}>
        <torusGeometry args={[radius, tube, 24, 160]} />
        <Gloss color={color} />
      </mesh>
    </group>
  );
}

type FloatItem = { shape: 'box' | 'sphere' | 'torus' | 'cone' | 'oct' | 'capsule'; color: string; position: [number, number, number]; scale?: number };

/** A few floating toy shapes with gentle spin. */
export function Floaters({ items }: { items: FloatItem[] }) {
  const refs = useRef<THREE.Mesh[]>([]);
  const still = useStill();
  const seeds = useMemo(() => items.map((_, i) => i * 1.7), [items]);
  useFrame(({ clock }) => {
    if (still) return;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const t = clock.elapsedTime + seeds[i];
      m.rotation.x = t * 0.35;
      m.rotation.y = t * 0.5;
      m.position.y = items[i].position[1] + Math.sin(t * 0.9) * 0.15;
    });
  });
  return (
    <>
      {items.map((it, i) => (
        <mesh key={i} ref={(m) => { if (m) refs.current[i] = m; }} position={it.position} scale={it.scale ?? 0.3}>
          {it.shape === 'box' && <boxGeometry args={[1, 1, 1]} />}
          {it.shape === 'sphere' && <sphereGeometry args={[0.6, 32, 32]} />}
          {it.shape === 'torus' && <torusGeometry args={[0.5, 0.22, 24, 48]} />}
          {it.shape === 'cone' && <coneGeometry args={[0.6, 1, 32]} />}
          {it.shape === 'oct' && <octahedronGeometry args={[0.7]} />}
          {it.shape === 'capsule' && <capsuleGeometry args={[0.35, 0.6, 12, 24]} />}
          <Gloss color={it.color} />
        </mesh>
      ))}
    </>
  );
}
