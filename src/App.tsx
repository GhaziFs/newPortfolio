import Header from './components/Header';
import Hero from './components/Hero';
import Makkah from './components/Makkah';
import Projects from './components/Projects';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';

// The page's own colors (bg-paper, text-ink) are on <body> in index.html, so they also cover
// overscroll and the moment before React renders.
export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Makkah />
        <Projects />
        <Testimonials />
        <Contact />
      </main>
    </>
  );
}
