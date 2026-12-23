import { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { CustomCursor, LoadingScreen } from '@/components/common';
import Navbar from '@/components/navigation/Navbar';
import ScrollManager from '@/components/navigation/ScrollManager';
import SkipLink from '@/components/navigation/SkipLink';
import { IntroContext } from '@/context/IntroContext';
import BackgroundEffects from './BackgroundEffects';
import Footer from './Footer';

const MAIN_CONTENT_ID = 'main-content';
const INTRO_KEY = 'portfolio:intro-seen';

/**
 * The intro loader is a desktop flourish. Skip it for reduced-motion users, on repeat
 * visits in a session, on phones/tablets (it doubled the time to first content on a
 * throttled phone in Lighthouse) and when the browser asks to save data.
 */
const shouldSkipIntro = () =>
  window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 767px), (pointer: coarse)')
    .matches ||
  navigator.connection?.saveData === true ||
  sessionStorage.getItem(INTRO_KEY) === '1';

/**
 * App shell for every route. `reducedMotion="user"` makes all Framer Motion
 * animations honour the OS-level prefers-reduced-motion setting.
 */
export default function MainLayout() {
  const [introDone, setIntroDone] = useState(shouldSkipIntro);

  const finishIntro = useCallback(() => {
    sessionStorage.setItem(INTRO_KEY, '1');
    setIntroDone(true);
  }, []);

  useEffect(() => {
    if (introDone) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [introDone]);

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext value={introDone}>
        <AnimatePresence>
          {!introDone && <LoadingScreen key="loader" onComplete={finishIntro} />}
        </AnimatePresence>
        <ScrollManager />
        <CustomCursor />
        <SkipLink targetId={MAIN_CONTENT_ID} />
        <BackgroundEffects />
        <Navbar />
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className="relative overflow-x-clip outline-none">
          <Suspense fallback={<div className="min-h-svh" />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
      </IntroContext>
    </MotionConfig>
  );
}
