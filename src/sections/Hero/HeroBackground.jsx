/**
 * Cinematic hero backdrop: drifting aurora blobs, light beams and a bottom fade.
 * Layers marked `data-parallax` are scrubbed by GSAP (see useParallax).
 */
export default function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div data-parallax="0.35" className="absolute inset-0">
        <div className="absolute top-[-10%] left-[-10%] h-[38rem] w-[38rem] animate-aurora rounded-full bg-accent/20 blur-[130px]" />
        <div className="absolute top-[20%] right-[-15%] h-[32rem] w-[32rem] animate-aurora rounded-full bg-cyan/12 blur-[120px] [animation-delay:-6s]" />
        <div className="absolute bottom-[-20%] left-[30%] h-[28rem] w-[28rem] animate-aurora rounded-full bg-accent-deep/25 blur-[120px] [animation-delay:-12s]" />
      </div>

      {/* Vertical light beams */}
      <div data-parallax="0.15" className="absolute inset-0 hidden md:block">
        <div className="absolute top-0 left-[18%] h-[60%] w-px bg-linear-to-b from-transparent via-accent/40 to-transparent" />
        <div className="absolute top-[10%] right-[22%] h-[50%] w-px bg-linear-to-b from-transparent via-cyan/30 to-transparent" />
        <div className="absolute top-0 left-[58%] h-[35%] w-px bg-linear-to-b from-transparent via-accent/25 to-transparent" />
      </div>

      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-canvas" />
    </div>
  );
}
