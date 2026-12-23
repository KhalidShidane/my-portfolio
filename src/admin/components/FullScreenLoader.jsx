import { LoaderCircle } from 'lucide-react';

export default function FullScreenLoader({ label = 'Loading…' }) {
  return (
    <div role="status" className="grid min-h-dvh place-items-center bg-canvas text-muted">
      <div className="flex items-center gap-3 text-sm">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-cyan" />
        {label}
      </div>
    </div>
  );
}
