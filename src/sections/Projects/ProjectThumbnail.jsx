import { FolderCode } from 'lucide-react';
import { cn, hasValue } from '@/utils';

// Rotating accent pairs so placeholder thumbnails don't look identical.
const GRADIENTS = [
  'from-accent/35 via-deep to-cyan/20',
  'from-cyan/30 via-deep to-accent-deep/30',
  'from-accent-deep/40 via-deep to-accent/20',
];

/**
 * Project image, or a generated cinematic placeholder until `thumbnail` is set.
 * Parent should be a `group` to enable the hover zoom.
 */
export default function ProjectThumbnail({ project, index = 0, className }) {
  if (hasValue(project.thumbnail)) {
    return (
      <div className={cn('overflow-hidden', className)}>
        <img
          src={project.thumbnail}
          alt={`Screenshot of ${project.title}`}
          width="640"
          height="400"
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-cinematic group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-linear-to-br',
        GRADIENTS[index % GRADIENTS.length],
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgb(148_163_184/0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgb(148_163_184/0.08)_1px,transparent_1px)] bg-size-[28px_28px] transition-transform duration-700 ease-cinematic group-hover:scale-110"
      />
      <span
        aria-hidden="true"
        className="absolute -right-2 -bottom-6 font-display text-[7rem] leading-none font-bold text-white/5"
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="relative flex h-full flex-col items-center justify-center gap-3 text-center">
        <span className="grid size-14 place-items-center rounded-2xl border border-line-strong surface-glass transition-transform duration-500 ease-cinematic group-hover:-translate-y-1 group-hover:scale-110">
          <FolderCode aria-hidden="true" className="size-6 text-cyan" />
        </span>
        <span className="font-mono text-[11px] text-subtle">[Project thumbnail]</span>
      </div>
    </div>
  );
}
