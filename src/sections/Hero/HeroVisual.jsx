import { motion } from 'framer-motion';
import { Braces, Database, Server, Terminal } from 'lucide-react';
import { ProfileVisual } from '@/components/common';
import { profile } from '@/data/portfolioData';
import { DURATION, EASE } from '@/animations';

// Decorative only — generic symbols, not claims about specific skills.
const CHIPS = [
  { icon: Braces, className: 'top-[8%] -left-6' },
  { icon: Server, className: 'top-[38%] -right-7' },
  { icon: Database, className: 'bottom-[22%] -left-8' },
  { icon: Terminal, className: '-top-5 right-[18%]' },
];

/** Profile frame with orbit rings, glow and GSAP-floated tech chips. */
export default function HeroVisual({ play }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, filter: 'blur(12px)' }}
      animate={play ? { opacity: 1, scale: 1, filter: 'blur(0px)' } : undefined}
      transition={{ duration: DURATION.cinematic, ease: EASE.cinematic, delay: 0.35 }}
      className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm lg:max-w-none"
    >
      {/* Glow + orbit rings */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute inset-[8%] animate-glow-pulse rounded-full bg-accent/25 blur-[80px]" />
        <div className="absolute inset-[-8%] rounded-full border border-line" />
        <div className="absolute inset-[-18%] hidden rounded-full border border-dashed border-line sm:block" />
      </div>

      <ProfileVisual priority />

      {/* Floating chips (desktop float handled by GSAP via data-float) */}
      {CHIPS.map(({ icon: ChipIcon, className }) => (
        <div
          key={className}
          data-float
          aria-hidden="true"
          className={`absolute hidden size-14 place-items-center rounded-2xl border border-line-strong surface-glass shadow-card sm:grid ${className}`}
        >
          <ChipIcon className="size-6 text-cyan" />
        </div>
      ))}

      {/* Status card */}
      <div
        data-float
        className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-line-strong surface-glass px-4 py-2.5 text-sm whitespace-nowrap shadow-card lg:-left-10 lg:translate-x-0"
      >
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-cyan" />
        </span>
        <span className="text-body">{profile.availability}</span>
      </div>
    </motion.div>
  );
}
