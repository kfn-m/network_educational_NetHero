import Logo from './components/Logo.jsx';
import TopBar from './components/TopBar.jsx';
import SideRail from './components/SideRail.jsx';
import AudioToggle from './components/AudioToggle.jsx';
import Hero from './sections/Hero.jsx';
import Chapter from './sections/Chapter.jsx';
import Footer from './sections/Footer.jsx';
import { chapters } from './data/chapters.js';
import { useSmoothScroll } from './hooks/useSmoothScroll.js';

export default function App() {
  useSmoothScroll();

  return (
    <div className="app">
      <a className="skip-link" href="#what-is-network">
        تجاوز إلى المحتوى
      </a>

      <TopBar />

      <header className="site-head">
        <a className="brand" href="#top" aria-label="NetHero، الصفحة الرئيسية">
          <Logo />
          <span className="brand__text">
            <span className="brand__name">
              Net<b>Hero</b>
            </span>
            <span className="brand__sub">Zero to hero</span>
          </span>
        </a>
        <AudioToggle />
      </header>

      <SideRail items={chapters} />

      <main id="top">
        <Hero />
        {chapters.map((chapter, index) => (
          <Chapter key={chapter.id} chapter={chapter} index={index} />
        ))}
      </main>

      <Footer />
    </div>
  );
}
