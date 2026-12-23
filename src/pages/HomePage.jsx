import { SITE_TITLE } from '@/data/seo';
import About from '@/sections/About/About';
import Contact from '@/sections/Contact/Contact';
import Education from '@/sections/Education/Education';
import Experience from '@/sections/Experience/Experience';
import Hero from '@/sections/Hero/Hero';
import Projects from '@/sections/Projects/Projects';
import Skills from '@/sections/Skills/Skills';

export default function HomePage() {
  return (
    <>
      <title>{SITE_TITLE}</title>
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Education />
      <Contact />
    </>
  );
}
