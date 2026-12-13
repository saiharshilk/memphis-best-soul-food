import { ActionBar, Hero, Nav } from './components/Top';
import { MenuSection } from './components/Menu';
import { About, Footer, Reviews, Specials, Visit } from './components/Lower';

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <MenuSection />
        <Specials />
        <About />
        <Reviews />
        <Visit />
      </main>
      <Footer />
      <ActionBar />
    </>
  );
}
