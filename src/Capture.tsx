import { Suspense, lazy } from 'react';
import { Logo } from './components/Art';

const HeroScene = lazy(() => import('./three/HeroScene'));
const PlateScene = lazy(() => import('./three/PlateScene'));
const RecordScene = lazy(() => import('./three/RecordScene'));

const ready = () => setTimeout(() => ((window as unknown as { __ready: boolean }).__ready = true), 1500);

/** Renders one scene full-viewport for scripts/posters.mjs. Not reachable from the site's UI. */
export default function Capture({ which }: { which: string }) {
  const common = { active: true, onReady: ready, reduced: true, capture: true };
  return (
    <div style={{ position: 'fixed', inset: 0, background: which === 'plate' || which === 'record' ? 'transparent' : '#1F1B18' }}>
      <Suspense fallback={null}>
        {(which === 'hero' || which === 'hero-mobile' || which === 'og') && <HeroScene {...common} mobile={false} />}
        {which === 'plate' && <PlateScene {...common} plate={{ meat: null, sides: [], sweet: null }} />}
        {which === 'record' && <RecordScene {...common} track={0} />}
      </Suspense>
      {which === 'og' && (
        <div style={{ position: 'absolute', left: 56, top: 48, display: 'flex', alignItems: 'center', gap: 28 }}>
          <Logo size={190} />
          <div className="showbill" style={{ color: '#F8F1E4', fontSize: 78, textShadow: '4px 4px 0 #B5563A' }}>
            Memphis Best
            <br />
            <span className="fountain">Soul Food</span>
          </div>
        </div>
      )}
    </div>
  );
}
