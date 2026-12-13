import { createRoot } from 'react-dom/client';
import '@fontsource/alfa-slab-one/latin-400.css';
import '@fontsource-variable/fraunces/wght.css';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/source-sans-3/wght.css';
import '@fontsource/yellowtail/latin-400.css';
import '@fontsource/permanent-marker/latin-400.css';
import './index.css';
import App from './App';

const capture = new URLSearchParams(location.search).get('capture');

if (capture) {
  // Poster capture mode — used only by scripts/posters.mjs to render static fallbacks.
  import('./Capture').then(({ default: Capture }) => createRoot(document.getElementById('root')!).render(<Capture which={capture} />));
} else {
  createRoot(document.getElementById('root')!).render(<App />);
}
