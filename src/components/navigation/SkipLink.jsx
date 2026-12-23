/** Lets keyboard users jump past the navigation straight to the content. */
export default function SkipLink({ targetId }) {
  return (
    <a
      href={`#${targetId}`}
      className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-lg bg-accent-solid px-4 py-2 text-sm font-medium text-white transition-transform focus:translate-y-0"
    >
      Skip to content
    </a>
  );
}
