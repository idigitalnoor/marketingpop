import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { createContext, Suspense, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { hasWebGL, useReducedMotion } from '../../lib/hooks';

const StillCtx = createContext(false);
/** True when motion should be frozen (prefers-reduced-motion). */
export const useStill = () => useContext(StillCtx);

interface StageProps {
  children: ReactNode;
  /** Rendered when WebGL is unavailable. */
  fallback: ReactNode;
  className?: string;
  camera?: { position: [number, number, number]; fov?: number };
  label: string;
  /** false = purely decorative: no pointer hit-testing (raycasts) on every mouse move. */
  interactive?: boolean;
}

/**
 * Shared 3D stage: studio lighting, glossy reflections, pauses rendering when off-screen,
 * and falls back to SVG art when WebGL is not available.
 */
export function Stage({ children, fallback, className = '', camera = { position: [0, 0, 7], fov: 40 }, label, interactive = true }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [gl] = useState(() => hasWebGL());
  const still = useReducedMotion();

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '120px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} role="img" aria-label={label}>
      {!gl ? (
        fallback
      ) : (
        <StillCtx.Provider value={still}>
          <Canvas
            dpr={[1, 1.25] /* sharp enough for soft shapes; keeps the GPU (and laptops) cool */}
            frameloop={visible ? (still ? 'demand' : 'always') : 'never'}
            camera={{ position: camera.position, fov: camera.fov ?? 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            style={{ touchAction: 'pan-y', pointerEvents: interactive ? undefined : 'none' }}
            events={interactive ? undefined : () => ({ enabled: false, priority: 0 })}
          >
            {/* Bright, soft studio light for a white world */}
            <hemisphereLight args={['#ffffff', '#F0E7DE', 1.1]} />
            <directionalLight position={[3, 6, 6]} intensity={1.5} />
            <directionalLight position={[-5, 1, 2]} intensity={0.35} color="#6ED4ED" />
            <Suspense fallback={null}>
              <Environment resolution={128} frames={1}>
                <color attach="background" args={['#f4f6f8']} />
                <Lightformer form="rect" intensity={2.4} position={[0, 5, 4]} scale={[10, 4, 1]} />
                <Lightformer form="rect" intensity={1.2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} />
                <Lightformer form="rect" intensity={0.8} color="#FFE31E" position={[6, 0, 0]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
              </Environment>
              {children}
            </Suspense>
          </Canvas>
        </StillCtx.Provider>
      )}
    </div>
  );
}
