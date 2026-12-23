import { socials } from '@/data/portfolioData';
import { cn, hasValue } from '@/utils';
import Icon from './Icon';

const ITEM =
  'grid size-11 place-items-center rounded-full border border-line-strong bg-surface/60 text-muted transition-all duration-300 ease-cinematic';

/**
 * Social icon row. Links without a real `href` in portfolioData.js render
 * as dimmed, non-interactive icons so the layout is still previewable.
 */
export default function SocialLinks({ className, itemClassName }) {
  return (
    <ul className={cn('flex items-center gap-3', className)} aria-label="Social media">
      {socials.map(({ id, label, icon, href }) =>
        hasValue(href) ? (
          <li key={id}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className={cn(
                ITEM,
                'hover:-translate-y-0.5 hover:border-line-accent hover:text-heading hover:shadow-glow',
                itemClassName,
              )}
            >
              <Icon name={icon} size={18} />
            </a>
          </li>
        ) : (
          <li key={id}>
            <span
              title={`${label} — add your link in portfolioData.js`}
              className={cn(ITEM, 'opacity-50', itemClassName)}
            >
              <Icon name={icon} size={18} />
              <span className="sr-only">{label} (link not added yet)</span>
            </span>
          </li>
        ),
      )}
    </ul>
  );
}
