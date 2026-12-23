import { Link } from 'react-router-dom';
import { profile } from '@/data/portfolioData';
import { sectionPath } from '@/data/navigation';
import { cn } from '@/utils';

/** Wordmark: code-bracket mark + name. Links to the top of the home page. */
export default function Logo({ className, onClick }) {
  return (
    <Link
      to={sectionPath('home')}
      onClick={onClick}
      className={cn('group flex items-center gap-2.5 font-display font-semibold', className)}
    >
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-xl border border-line-accent bg-surface font-mono text-sm text-cyan transition-shadow duration-300 group-hover:shadow-glow-cyan"
      >
        {'</>'}
      </span>
      <span className="whitespace-nowrap text-heading">{profile.name}</span>
      <span className="sr-only">, back to home</span>
    </Link>
  );
}
