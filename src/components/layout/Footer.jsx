import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { Logo, SocialLinks } from '@/components/common';
import { NAV_LINKS, sectionPath } from '@/data/navigation';
import { profile } from '@/data/portfolioData';
import Container from './Container';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line bg-void/60">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-accent/50 to-transparent"
      />
      <Container className="grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_auto] md:items-start">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="text-sm text-muted">{profile.tagline}</p>
          <SocialLinks />
        </div>

        <nav aria-label="Footer">
          <p className="mb-4 font-mono text-xs tracking-[0.2em] text-subtle uppercase">Navigate</p>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
            {NAV_LINKS.map(({ id, label }) => (
              <li key={id}>
                <Link
                  to={sectionPath(id)}
                  className="text-muted transition-colors hover:text-heading"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link
          to={sectionPath('home')}
          className="group inline-flex items-center gap-2 self-start text-sm text-muted transition-colors hover:text-heading"
        >
          Back to top
          <span className="grid size-9 place-items-center rounded-full border border-line-strong transition-all group-hover:-translate-y-1 group-hover:border-line-accent">
            <ArrowUp aria-hidden="true" className="size-4" />
          </span>
        </Link>
      </Container>

      <Container className="flex flex-col gap-2 border-t border-line py-6 text-xs text-subtle sm:flex-row sm:justify-between">
        <p>
          &copy; {year} {profile.name}. All rights reserved.
        </p>
        <p className="font-mono">Built with React · Tailwind CSS · Framer Motion · GSAP</p>
      </Container>
    </footer>
  );
}
