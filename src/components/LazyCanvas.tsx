import { Suspense, useEffect, useRef, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { hasWebGL, lowPower, useInView } from '../lib/env';

export interface SceneProps {
  active: boolean;
  onReady: () => void;
}

interface Props<P> {
  poster: string;
  posterAlt: string;
  label: string;
  scene: LazyExoticComponent<ComponentType<P & SceneProps>>;
  sceneProps: P;
  className?: string;
  /** Rendered instead of the 3D scene when WebGL is unavailable (posters stay otherwise). */
  fallback?: React.ReactNode;
  eager?: boolean;
}

/**
 * Shows a static poster instantly, then mounts a lazily-loaded R3F scene after first paint
 * once the stage is near the viewport. Pauses when offscreen via the `active` prop.
 */
export function LazyCanvas<P extends object>({ poster, posterAlt, label, scene: Scene, sceneProps, className, fallback, eager }: Props<P>) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, eager ? '0px' : '300px');
  const [armed, setArmed] = useState(false);
  const [ready, setReady] = useState(false);
  const [gl] = useState(() => (typeof window === 'undefined' ? false : hasWebGL() && !lowPower()));

  useEffect(() => {
    if (!gl || armed || !inView) return;
    const start = () => setArmed(true);
    const ric = 'requestIdleCallback' in window ? window.requestIdleCallback.bind(window) : null;
    if (document.readyState === 'complete') {
      const id = ric ? ric(start, { timeout: 1500 }) : window.setTimeout(start, 300);
      return () => (ric ? window.cancelIdleCallback(id) : clearTimeout(id));
    }
    const onLoad = () => (ric ? ric(start, { timeout: 1500 }) : setTimeout(start, 300));
    window.addEventListener('load', onLoad, { once: true });
    return () => window.removeEventListener('load', onLoad);
  }, [gl, armed, inView]);

  return (
    <div ref={ref} className={className} role="img" aria-label={label}>
      <div className="stage" aria-hidden="true">
        {!gl && fallback ? (
          fallback
        ) : (
          <img src={poster} alt={posterAlt} decoding="async" draggable={false} style={{ opacity: ready ? 0 : 1, transition: 'opacity 600ms ease' }} />
        )}
      </div>
      {gl && armed && (
        <div className="stage canvas-fade" style={{ opacity: ready ? 1 : 0 }} aria-hidden="true">
          <Suspense fallback={null}>
            <Scene {...sceneProps} active={inView} onReady={() => setReady(true)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
