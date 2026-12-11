import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { pointer } from '../../lib/hooks';
import { Mascot, type Pose } from '../characters/Mascot';
import { C, Floaters, Gloss, Matte, NeonRing } from './Characters';
import { Stage, useStill } from './Stage';

/** Makes the custom cursor react when hovering a 3D object. */
function useCursorHover(label: string) {
  const el = useThree((s) => s.gl.domElement);
  return {
    onPointerOver: () => { el.setAttribute('data-cursor', 'object'); el.setAttribute('data-cursor-label', label); },
    onPointerOut: () => { el.removeAttribute('data-cursor'); el.removeAttribute('data-cursor-label'); },
  };
}

const FallbackPop = ({ pose = 'cool' }: { pose?: Pose }) => <div className="flex h-full items-center justify-center"><Mascot pose={pose} className="w-1/2 max-w-[260px]" /></div>;

/* ═══════════════ HOME HERO — a soft 3D stage for POP ═══════════════ */
function HeroContent() {
  const world = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const still = useStill();
  const viewport = useThree((s) => s.viewport);
  const size = useThree((s) => s.size);
  const mobile = size.width < 1024;
  const baseX = mobile ? 0 : viewport.width * 0.15;

  useFrame(({ clock }) => {
    const p = Math.min(window.scrollY / window.innerHeight, 1.2);
    if (world.current) {
      world.current.position.y = THREE.MathUtils.lerp(world.current.position.y, -p * 2.4, 0.12);
      world.current.rotation.y = THREE.MathUtils.lerp(world.current.rotation.y, p * 1.4 + (still ? 0 : pointer.x * 0.25), 0.07);
      world.current.rotation.x = THREE.MathUtils.lerp(world.current.rotation.x, still ? 0 : -pointer.y * 0.12, 0.07);
    }
    if (rings.current) {
      rings.current.rotation.x = 1.25 + p * 0.5;
      rings.current.scale.setScalar(1 + p * 0.5);
    }
    if (orbit.current && !still) orbit.current.rotation.y = clock.elapsedTime * 0.22;
  });

  return (
    <group ref={world} position={[baseX, mobile ? -0.2 : -0.15, 0]} scale={mobile ? 0.85 : 0.95}>
      {/* pedestal POP stands on */}
      <group position={[0, -1.12, 0]} rotation={[0.18, 0, 0]}>
        <mesh><cylinderGeometry args={[1.05, 1.12, 0.26, 64]} /><Gloss color={C.white} /></mesh>
        <mesh position={[0, 0.135, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.05, 0.035, 16, 100]} /><Gloss color={C.pink} /></mesh>
        <mesh position={[0, -0.24, 0]}><cylinderGeometry args={[1.25, 1.32, 0.22, 64]} /><Gloss color={C.ivory} /></mesh>
      </group>
      <group ref={rings} position={[0, 0.15, 0]}>
        <NeonRing radius={1.6} color={C.sky} tube={0.05} speed={0.2} />
        <NeonRing radius={1.8} color={C.yellow} tube={0.032} speed={-0.12} rotation={[0.2, 0.3, 0]} />
      </group>
      <group ref={orbit}>
        <Floaters items={useMemo(() => [
          { shape: 'sphere', color: C.pink, position: [2.0, 1.2, 0.4], scale: 0.3 },
          { shape: 'torus', color: C.yellow, position: [-1.9, 1.1, -0.4], scale: 0.3 },
          { shape: 'capsule', color: C.sky, position: [-1.7, -1.0, 0.9], scale: 0.32 },
          { shape: 'box', color: C.ivory, position: [1.8, -0.9, -1.0], scale: 0.28 },
          { shape: 'oct', color: C.sky, position: [0.6, 2.2, -1.0], scale: 0.24 },
        ] satisfies Parameters<typeof Floaters>[0]['items'], [])} />
      </group>
    </group>
  );
}

export function HeroScene({ className }: { className?: string }) {
  return (
    <Stage className={className} camera={{ position: [0, 0.2, 8], fov: 38 }} label="Soft 3D rings and floating shapes around a white pedestal" fallback={null} interactive={false}>
      <HeroContent />
    </Stage>
  );
}

/* ═══════════════ ABOUT — idea machine ═══════════════ */
function LabContent({ onMachine }: { onMachine: () => void }) {
  const swirl = useRef<THREE.Group>(null);
  const machine = useRef<THREE.Group>(null);
  const kick = useRef(0);
  const still = useStill();
  const hover = useCursorHover('Make idea');
  useFrame((_, d) => {
    kick.current = Math.max(0, kick.current - d * 2);
    if (swirl.current && !still) swirl.current.rotation.y += d * (0.8 + kick.current * 8);
    if (machine.current) {
      machine.current.position.x = Math.sin(kick.current * 40) * 0.04 * kick.current;
      machine.current.rotation.y = THREE.MathUtils.lerp(machine.current.rotation.y, still ? 0 : pointer.x * 0.3, 0.05);
    }
  });
  return (
    <group position={[0.8, -0.3, 0]}>
      <group ref={machine} {...hover} onClick={(e) => { e.stopPropagation(); kick.current = 1; onMachine(); }}>
        <mesh position={[0, -1.3, 0]}><cylinderGeometry args={[1.2, 1.4, 0.7, 64]} /><Gloss color={C.white} /></mesh>
        <mesh position={[0, -0.95, 0]}><torusGeometry args={[1.15, 0.07, 16, 80]} /><Gloss color={C.yellow} /></mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.95, 0.95, 2.1, 64, 1, true]} />
          <meshPhysicalMaterial color={C.sky} transparent opacity={0.18} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.55, 0]}><coneGeometry args={[1.05, 0.7, 64, 1, true]} /><Gloss color={C.pink} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 2.05, 0]}><sphereGeometry args={[0.24, 32, 32]} /><Gloss color={C.yellow} /></mesh>
        <group ref={swirl}>
          {Array.from({ length: 9 }).map((_, i) => {
            const a = (i / 9) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.55, -0.6 + (i / 9) * 1.6, Math.sin(a) * 0.55]}>
                {i % 2 ? <boxGeometry args={[0.22, 0.22, 0.22]} /> : <sphereGeometry args={[0.15, 20, 20]} />}
                <Gloss color={[C.yellow, C.pink, C.sky][i % 3]} />
              </mesh>
            );
          })}
        </group>
      </group>
      <Floaters items={useMemo(() => [
        { shape: 'oct', color: C.yellow, position: [-2.2, 1.6, -1], scale: 0.26 },
        { shape: 'torus', color: C.sky, position: [2.2, 1.6, -0.8], scale: 0.28 },
        { shape: 'sphere', color: C.pink, position: [1.9, -1.6, 0.8], scale: 0.26 },
      ] satisfies Parameters<typeof Floaters>[0]['items'], [])} />
    </group>
  );
}
export function LabScene({ className, onMachine }: { className?: string; onMachine: () => void }) {
  return (
    <Stage className={className} camera={{ position: [0, 0.4, 8], fov: 40 }} label="A soft 3D idea machine" fallback={<FallbackPop pose="think" />}>
      <LabContent onMachine={onMachine} />
    </Stage>
  );
}

/* ═══════════════ SERVICE WORLDS ═══════════════ */
function Spin({ children, speed = 0.3, amp = 0.35 }: { children: React.ReactNode; speed?: number; amp?: number }) {
  const ref = useRef<THREE.Group>(null);
  const still = useStill();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, (still ? 0 : Math.sin(clock.elapsedTime * speed) * 0.2) + pointer.x * amp, 0.06);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -pointer.y * 0.15, 0.06);
  });
  return <group ref={ref}>{children}</group>;
}

function Heart({ position, color = C.pink, scale = 0.25 }: { position: [number, number, number]; color?: string; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[-0.32, 0.2, 0]}><sphereGeometry args={[0.45, 24, 24]} /><Gloss color={color} /></mesh>
      <mesh position={[0.32, 0.2, 0]}><sphereGeometry args={[0.45, 24, 24]} /><Gloss color={color} /></mesh>
      <mesh position={[0, -0.25, 0]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.75, 0.75, 0.75]} /><Gloss color={color} /></mesh>
    </group>
  );
}

function SocialWorld() {
  const feed = useRef<THREE.Group>(null);
  const still = useStill();
  useFrame(({ clock }) => { if (feed.current && !still) feed.current.position.y = ((clock.elapsedTime * 0.25) % 1.1) - 0.55; });
  return (
    <Spin>
      <group rotation={[0, -0.25, 0.06]}>
        <RoundedBox args={[1.9, 3.6, 0.22]} radius={0.24} smoothness={6}><Gloss color={C.navy} /></RoundedBox>
        <RoundedBox args={[1.7, 3.3, 0.05]} radius={0.16} position={[0, 0, 0.11]}><Matte color={C.white} /></RoundedBox>
        <group position={[0, 0, 0.15]}>
          <group ref={feed}>
            {[1.1, 0, -1.1, -2.2].map((y, i) => (
              <RoundedBox key={i} args={[1.45, 0.9, 0.04]} radius={0.08} position={[0, y, 0]}><Gloss color={[C.pink, C.sky, C.yellow, C.pink][i]} /></RoundedBox>
            ))}
          </group>
        </group>
      </group>
      <Heart position={[1.6, 1.2, 0.5]} />
      <Heart position={[-1.6, -0.6, 0.4]} color={C.yellow} scale={0.2} />
      <RoundedBox args={[0.9, 0.55, 0.2]} radius={0.2} position={[-1.5, 1.3, 0.3]}><Gloss color={C.sky} /></RoundedBox>
      <RoundedBox args={[0.7, 0.45, 0.2]} radius={0.18} position={[1.7, -1.1, 0.2]}><Gloss color={C.yellow} /></RoundedBox>
    </Spin>
  );
}

function CityWorld({ active, onPin }: { active: boolean; onPin: () => void }) {
  const pin = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const still = useStill();
  const hover = useCursorHover('Activate');
  const blocks = useMemo(() => {
    const out: { x: number; z: number; h: number; c: string }[] = [];
    for (let x = -3; x <= 3; x++) for (let z = -3; z <= 2; z++) {
      if (Math.abs(x) < 1 && Math.abs(z) < 1) continue;
      out.push({ x: x * 0.62, z: z * 0.62, h: 0.2 + ((x * 7 + z * 13 + 40) % 9) * 0.09, c: [C.white, C.ivory, C.sky, C.white, C.yellow][(x * 3 + z * 5 + 50) % 5] });
    }
    return out;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (pin.current) {
      pin.current.position.y = THREE.MathUtils.lerp(pin.current.position.y, active ? 1.9 : 1.4 + (still ? 0 : Math.sin(t * 2) * 0.12), 0.1);
      if (!still) pin.current.rotation.y = t * (active ? 2 : 0.8);
    }
    if (pulse.current) {
      const k = (t * 0.7) % 1;
      pulse.current.scale.setScalar(0.4 + k * (active ? 3.5 : 1.8));
      (pulse.current.material as THREE.MeshStandardMaterial).opacity = (1 - k) * 0.8;
    }
  });
  return (
    <group rotation={[0.55, -0.6, 0]} position={[0, -0.6, 0]}>
      <Spin amp={0.2}>
        <RoundedBox args={[4.8, 0.24, 4.2]} radius={0.1} position={[0, -0.12, -0.3]}><Gloss color={C.white} /></RoundedBox>
        {blocks.map((b, i) => (
          <RoundedBox key={i} args={[0.42, b.h, 0.42]} radius={0.05} position={[b.x, b.h / 2, b.z]}><Gloss color={b.c} /></RoundedBox>
        ))}
        <mesh ref={pulse} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.4, 0.5, 48]} />
          <meshStandardMaterial color={C.pink} transparent />
        </mesh>
        <group ref={pin} {...hover} onClick={(e) => { e.stopPropagation(); onPin(); }}>
          <mesh position={[0, 0.35, 0]}><sphereGeometry args={[0.5, 40, 40]} /><Gloss color={C.pink} /></mesh>
          <mesh position={[0, -0.25, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.44, 0.85, 40]} /><Gloss color={C.pink} /></mesh>
          <mesh position={[0, 0.35, 0.36]}><sphereGeometry args={[0.2, 24, 24]} /><Gloss color={C.white} /></mesh>
        </group>
      </Spin>
    </group>
  );
}

function StudioWorld() {
  const posters = useRef<THREE.Group>(null);
  const still = useStill();
  useFrame(({ clock }) => {
    if (!posters.current || still) return;
    posters.current.children.forEach((c, i) => { c.position.y = [1.1, -0.2, 0.6, -1.2][i] + Math.sin(clock.elapsedTime + i) * 0.12; });
  });
  return (
    <Spin>
      <group ref={posters}>
        {([[-1.6, 1.1, -0.5, C.pink, -0.2], [1.5, -0.2, -0.6, C.sky, 0.25], [0.2, 0.6, -1.4, C.yellow, 0.05], [-0.9, -1.2, 0.2, C.navy, -0.1]] as const).map(([x, y, z, c, r], i) => (
          <group key={i} position={[x, y, z]} rotation={[0, 0, r]}>
            <RoundedBox args={[1.3, 1.75, 0.08]} radius={0.06}><Gloss color={C.white} /></RoundedBox>
            <RoundedBox args={[1.1, 1.0, 0.04]} radius={0.05} position={[0, 0.25, 0.05]}><Gloss color={c} /></RoundedBox>
            <mesh position={[-0.2, -0.5, 0.06]}><boxGeometry args={[0.7, 0.09, 0.02]} /><Matte color={C.navy} /></mesh>
            <mesh position={[-0.3, -0.65, 0.06]}><boxGeometry args={[0.5, 0.06, 0.02]} /><Matte color={C.navy} /></mesh>
          </group>
        ))}
      </group>
      <group position={[1.6, 1.3, 0.6]} rotation={[0.2, -0.3, 0]}>
        {[C.yellow, C.sky, C.pink, C.navy].map((c, i) => (
          <RoundedBox key={c} args={[0.32, 1.2, 0.05]} radius={0.04} position={[0, 0.5, i * 0.06]} rotation={[0, 0, -0.35 + i * 0.25]}><Gloss color={c} /></RoundedBox>
        ))}
      </group>
      <Floaters items={useMemo(() => [
        { shape: 'torus', color: C.yellow, position: [-2.2, -0.2, 0.8], scale: 0.34 },
        { shape: 'cone', color: C.pink, position: [2.3, -1.3, 0.5], scale: 0.3 },
        { shape: 'oct', color: C.sky, position: [0.4, 2.2, 0], scale: 0.26 },
      ] satisfies Parameters<typeof Floaters>[0]['items'], [])} />
    </Spin>
  );
}

function FilmWorld({ playing, onPlay }: { playing: boolean; onPlay: () => void }) {
  const strip = useRef<THREE.Group>(null);
  const play = useRef<THREE.Group>(null);
  const bars = useRef<THREE.Group>(null);
  const head = useRef<THREE.Mesh>(null);
  const still = useStill();
  const hover = useCursorHover(playing ? 'Pause' : 'Play');
  useFrame(({ clock }, d) => {
    const t = clock.elapsedTime;
    if (strip.current && !still) strip.current.rotation.z += d * (playing ? 1.2 : 0.25);
    if (play.current) play.current.scale.setScalar(THREE.MathUtils.lerp(play.current.scale.x, playing ? 0.75 : 1 + Math.sin(t * 3) * 0.04, 0.15));
    if (bars.current) bars.current.children.forEach((b, i) => { b.scale.y = playing && !still ? 0.4 + Math.abs(Math.sin(t * 6 + i)) * 1.4 : 1; });
    if (head.current) head.current.position.x = playing ? -1.5 + ((t * 0.6) % 1) * 3 : -0.9;
  });
  return (
    <Spin>
      <group ref={strip} position={[0, 0, -1.2]}>
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2;
          return (
            <RoundedBox key={i} args={[0.2, 0.75, 0.08]} radius={0.04} position={[Math.cos(a) * 2.7, Math.sin(a) * 2.7, 0]} rotation={[0, 0, a]}>
              <Gloss color={i % 2 ? C.ivory : C.white} />
            </RoundedBox>
          );
        })}
      </group>
      <RoundedBox args={[3.4, 2.1, 0.22]} radius={0.16}><Gloss color={C.white} /></RoundedBox>
      <RoundedBox args={[3.1, 1.8, 0.04]} radius={0.08} position={[0, 0, 0.12]}><Gloss color={playing ? C.sky : C.navy} /></RoundedBox>
      <group ref={bars} position={[0, -0.55, 0.17]}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[-1.2 + i * 0.3, 0, 0]}><boxGeometry args={[0.16, 0.25, 0.04]} /><Gloss color={[C.yellow, C.white, C.pink][i % 3]} /></mesh>
        ))}
      </group>
      <group ref={play} position={[0, 0.2, 0.3]} {...hover} onClick={(e) => { e.stopPropagation(); onPlay(); }}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 0.18, 48]} /><Gloss color={C.pink} /></mesh>
        <mesh position={[0.05, 0, 0.12]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.24, 0.4, 3]} /><Gloss color={C.white} /></mesh>
      </group>
      <RoundedBox args={[3.4, 0.24, 0.12]} radius={0.06} position={[0, -1.45, 0.2]}><Gloss color={C.ivory} /></RoundedBox>
      <mesh ref={head} position={[-0.9, -1.45, 0.3]}><boxGeometry args={[0.07, 0.45, 0.07]} /><Gloss color={C.pink} /></mesh>
    </Spin>
  );
}

function NfcWorld({ tapped, onTap }: { tapped: boolean; onTap: () => void }) {
  const phone = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Mesh[]>([]);
  const card = useRef<THREE.Group>(null);
  const tapT = useRef(-10);
  const hover = useCursorHover('Tap');
  const still = useStill();
  const target = useMemo(() => ({ on: new THREE.Vector3(0.35, 0.35, 0.65), off: new THREE.Vector3(2.3, 1.4, 0.4) }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (tapped && tapT.current < 0) tapT.current = t;
    if (!tapped) tapT.current = -10;
    if (phone.current) {
      phone.current.position.lerp(tapped ? target.on : target.off, 0.09);
      phone.current.rotation.z = THREE.MathUtils.lerp(phone.current.rotation.z, tapped ? -0.15 : -0.4, 0.09);
    }
    if (card.current && !still) card.current.rotation.y = Math.sin(t * 0.6) * 0.25 + pointer.x * 0.3;
    rings.current.forEach((m, i) => {
      if (!m) return;
      const k = tapped ? ((t - tapT.current) * 0.9 + i / 3) % 1 : 0;
      m.scale.setScalar(0.5 + k * 3);
      (m.material as THREE.MeshStandardMaterial).opacity = tapped ? 1 - k : 0;
    });
  });
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => { if (m) rings.current[i] = m; }} position={[0, 0, 0.2]}>
          <torusGeometry args={[0.9, 0.04, 12, 80]} />
          <meshStandardMaterial color={[C.sky, C.pink, C.yellow][i]} transparent opacity={0} />
        </mesh>
      ))}
      <group ref={card} {...hover} onClick={(e) => { e.stopPropagation(); onTap(); }} rotation={[0.1, 0, 0.12]}>
        <RoundedBox args={[2.6, 1.6, 0.12]} radius={0.14}><Gloss color={C.white} /></RoundedBox>
        <RoundedBox args={[0.5, 0.4, 0.04]} radius={0.06} position={[-0.8, 0.2, 0.07]}><Gloss color={C.yellow} /></RoundedBox>
        <mesh position={[0.7, 0.2, 0.07]}><torusGeometry args={[0.2, 0.04, 12, 30, Math.PI * 0.6]} /><Gloss color={C.sky} /></mesh>
        <mesh position={[0.7, 0.2, 0.07]}><torusGeometry args={[0.34, 0.04, 12, 30, Math.PI * 0.6]} /><Gloss color={C.sky} /></mesh>
        <mesh position={[-0.35, -0.45, 0.07]}><boxGeometry args={[1.3, 0.1, 0.02]} /><Matte color={C.navy} /></mesh>
        <mesh position={[1.35, 0.7, 0]} rotation={[0, 0, 0.4]}><torusGeometry args={[0.22, 0.06, 16, 32]} /><Gloss color={C.pink} /></mesh>
      </group>
      <group ref={phone} position={[2.3, 1.4, 0.4]} rotation={[0.2, -0.3, -0.4]}>
        <RoundedBox args={[0.95, 1.8, 0.12]} radius={0.12}><Gloss color={C.navy} /></RoundedBox>
        <RoundedBox args={[0.82, 1.6, 0.03]} radius={0.08} position={[0, 0, 0.07]}><Gloss color={tapped ? C.sky : C.ivory} /></RoundedBox>
      </group>
    </group>
  );
}

/** Shrinks a ~6.4-unit-wide world so it never crops in narrow canvases (tablet, small laptop, phone). */
function FitWidth({ children, worldWidth = 6.4 }: { children: React.ReactNode; worldWidth?: number }) {
  const w = useThree((s) => s.viewport.width);
  return <group scale={Math.min(1, w / worldWidth)}>{children}</group>;
}

export function ServiceScene({ id, className, active, onActivate }: { id: 'social' | 'gbp' | 'design' | 'video' | 'nfc'; className?: string; active: boolean; onActivate: () => void }) {
  const labels = {
    social: 'A soft 3D smartphone with a scrolling content feed, hearts and chat bubbles',
    gbp: 'A miniature 3D city with a pink location pin',
    design: 'A 3D design studio with floating posters, colour swatches and shapes',
    video: 'A 3D screen with a play button, film strip and editing timeline',
    nfc: 'A 3D NFC card and a phone that taps it, sending out connection rings',
  };
  return (
    <Stage className={className} camera={{ position: [0, 0.3, 8], fov: 40 }} label={labels[id]} fallback={<FallbackPop />}>
      <FitWidth>
        {id === 'social' && <SocialWorld />}
        {id === 'gbp' && <CityWorld active={active} onPin={onActivate} />}
        {id === 'design' && <StudioWorld />}
        {id === 'video' && <FilmWorld playing={active} onPlay={onActivate} />}
        {id === 'nfc' && <NfcWorld tapped={active} onTap={onActivate} />}
      </FitWidth>
    </Stage>
  );
}

/* ═══════════════ CONTACT — communicator ═══════════════ */
function ContactContent({ onDevice }: { onDevice: () => void }) {
  const dish = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const kick = useRef(0);
  const still = useStill();
  const hover = useCursorHover('Ping');
  useFrame(({ clock }, d) => {
    kick.current = Math.max(0, kick.current - d * 1.5);
    if (dish.current && !still) dish.current.rotation.y = Math.sin(clock.elapsedTime * 0.8) * 0.5 + kick.current * 6;
    if (body.current) body.current.rotation.y = THREE.MathUtils.lerp(body.current.rotation.y, -0.35 + (still ? 0 : pointer.x * 0.25), 0.06);
  });
  return (
    <group position={[1.2, -0.4, 0]}>
      <group ref={body} rotation={[0, -0.35, 0]} {...hover} onClick={(e) => { e.stopPropagation(); kick.current = 1; onDevice(); }}>
        <RoundedBox args={[1.9, 1.5, 1.05]} radius={0.3} smoothness={6}><Gloss color={C.white} /></RoundedBox>
        <RoundedBox args={[1.35, 0.85, 0.06]} radius={0.1} position={[0, 0.12, 0.53]}><Gloss color={C.sky} /></RoundedBox>
        {[-0.35, 0, 0.35].map((x, i) => (
          <mesh key={i} position={[x, -0.52, 0.53]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.1, 24]} /><Gloss color={[C.yellow, C.pink, C.sky][i]} /></mesh>
        ))}
        <mesh position={[0.5, 1.0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.6, 12]} /><Gloss color={C.navy} /></mesh>
        <group ref={dish} position={[0.5, 1.35, 0]}>
          <mesh rotation={[Math.PI / 2.4, 0, 0]}><sphereGeometry args={[0.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.2]} /><Gloss color={C.pink} side={THREE.DoubleSide} /></mesh>
        </group>
      </group>
      <mesh position={[-1.2, -1.05, 0]}><cylinderGeometry args={[2.6, 2.7, 0.2, 64]} /><Gloss color={C.ivory} /></mesh>
    </group>
  );
}
export function ContactScene({ className, onDevice }: { className?: string; onDevice: () => void }) {
  return (
    <Stage className={className} camera={{ position: [0, 0.8, 7], fov: 40 }} label="A soft 3D communication device" fallback={null}>
      <ContactContent onDevice={onDevice} />
    </Stage>
  );
}
