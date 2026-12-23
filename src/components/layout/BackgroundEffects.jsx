/** Fixed, decorative cinematic backdrop. Hidden from assistive tech. */
export default function BackgroundEffects() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-cinematic" />
      <div className="absolute inset-0 bg-grid" />
      <div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 animate-glow-pulse rounded-full bg-accent/10 blur-[120px]" />
      <div className="absolute inset-0 bg-noise" />
    </div>
  );
}
