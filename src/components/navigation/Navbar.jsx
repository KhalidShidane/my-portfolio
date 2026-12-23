import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { Button, Logo, SocialLinks, ThemeToggle } from '@/components/common';
import Container from '@/components/layout/Container';
import { NAV_LINKS, sectionPath } from '@/data/navigation';
import { profile } from '@/data/portfolioData';
import { useActiveSection, useMediaQuery, useScrolled } from '@/hooks';
import { DURATION, EASE } from '@/animations';
import { cn, hasValue } from '@/utils';
import MenuToggle from './MenuToggle';

const SECTION_IDS = NAV_LINKS.map((link) => link.id);
const MOBILE_MENU_ID = 'mobile-menu';

const menuList = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
const menuItem = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE.cinematic } },
};

/**
 * A PDF in profile.resumeUrl downloads directly; otherwise the CV is generated
 * from the portfolio content at /cv and the print dialog opens ("Save as PDF").
 */
function CvButton({ size = 'sm', className }) {
  const file = hasValue(profile.resumeUrl) ? profile.resumeUrl : null;
  return (
    <Button
      size={size}
      variant="secondary"
      icon={Download}
      href={file ?? undefined}
      download={file ? true : undefined}
      to={file ? undefined : '/cv?download'}
      className={className}
    >
      Download CV
    </Button>
  );
}

/** Sticky glass navigation with scroll-spy pill and animated mobile menu. */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const scrolled = useScrolled();
  const active = useActiveSection(SECTION_IDS, { enabled: isHome });
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const menuOpen = open && !isDesktop;
  const toggleRef = useRef(null);
  const firstLinkRef = useRef(null);

  // Close the menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return undefined;
    const toggle = toggleRef.current;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    firstLinkRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      toggle?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  const close = () => setOpen(false);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 h-(--nav-height) border-b transition-colors duration-500 ease-cinematic',
        scrolled || menuOpen ? 'border-line surface-glass' : 'border-transparent',
      )}
    >
      <Container
        as="nav"
        aria-label="Primary"
        className="flex h-full items-center justify-between gap-6"
      >
        <Logo onClick={close} />

        <ul className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map(({ id, label }) => {
            const isActive = active === id;
            return (
              <li key={id} className="relative">
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-line-accent bg-accent/10"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <Link
                  to={sectionPath(id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'relative block rounded-full px-3.5 py-2 text-sm transition-colors duration-300',
                    isActive ? 'text-heading' : 'text-muted hover:text-heading',
                  )}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <span className="hidden sm:block">
            <CvButton />
          </span>
          <MenuToggle
            ref={toggleRef}
            open={menuOpen}
            controls={MOBILE_MENU_ID}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden"
          />
        </div>
      </Container>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id={MOBILE_MENU_ID}
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: DURATION.base, ease: EASE.cinematic }}
            className="absolute inset-x-0 top-full flex h-[calc(100dvh-var(--nav-height))] flex-col overflow-y-auto border-b border-line bg-canvas/95 backdrop-blur-xl lg:hidden"
          >
            <motion.ul
              variants={menuList}
              initial="hidden"
              animate="visible"
              className="flex flex-col px-5 pt-6 sm:px-8"
            >
              {NAV_LINKS.map(({ id, label }, i) => (
                <motion.li key={id} variants={menuItem} className="border-b border-line">
                  <Link
                    ref={i === 0 ? firstLinkRef : undefined}
                    to={sectionPath(id)}
                    onClick={close}
                    aria-current={active === id ? 'location' : undefined}
                    className={cn(
                      'flex items-baseline gap-4 py-4 font-display text-3xl font-medium transition-colors',
                      active === id ? 'text-heading' : 'text-body/80 hover:text-heading',
                    )}
                  >
                    <span className="font-mono text-xs text-cyan">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    {label}
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
            <motion.div
              variants={menuItem}
              initial="hidden"
              animate="visible"
              className="mt-auto flex flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-8"
            >
              <CvButton size="md" />
              <SocialLinks />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
