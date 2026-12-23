import { Link } from 'react-router-dom';
import { cn } from '@/utils';

// `hover` styles are omitted for disabled buttons (no class-order conflicts).
const VARIANTS = {
  primary: {
    base: 'bg-accent-solid text-white shadow-glow',
    hover: 'hover:bg-accent-deep hover:-translate-y-0.5 active:translate-y-0',
  },
  secondary: {
    base: 'border border-line-strong surface-glass text-heading',
    hover: 'hover:border-line-accent hover:bg-surface-raised hover:-translate-y-0.5',
  },
  ghost: { base: 'text-muted', hover: 'hover:text-heading hover:bg-surface' },
  'danger-ghost': { base: 'text-red-300', hover: 'hover:bg-red-400/10 hover:text-red-200' },
  danger: {
    base: 'bg-red-500 text-white',
    hover: 'hover:bg-red-400 hover:-translate-y-0.5 active:translate-y-0',
  },
};

const SIZES = {
  sm: 'h-9 gap-1.5 px-4 text-sm',
  md: 'h-11 gap-2 px-6 text-sm',
  lg: 'h-13 gap-2.5 px-7 text-base',
};

/**
 * Polymorphic button.
 * - `to`        → React Router <Link> (in-app routes and /#section anchors)
 * - `href`      → <a> (set `external` to open in a new tab safely)
 * - `disabled`  → inert <button>; use `title` to explain why
 * - otherwise   → <button>
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  external = false,
  type = 'button',
  disabled = false,
  icon: Icon,
  iconPosition = 'right',
  className,
  children,
  ...props
}) {
  const classes = cn(
    'group/btn inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap',
    'transition-all duration-300 ease-cinematic',
    VARIANTS[variant].base,
    disabled ? 'cursor-not-allowed opacity-45' : VARIANTS[variant].hover,
    SIZES[size],
    className,
  );
  const icon = Icon ? (
    <Icon
      aria-hidden="true"
      className={cn(
        'size-4 shrink-0 transition-transform duration-300',
        !disabled && 'group-hover/btn:translate-x-0.5',
      )}
    />
  ) : null;
  const content = (
    <>
      {iconPosition === 'left' && icon}
      {children}
      {iconPosition === 'right' && icon}
    </>
  );

  if (disabled) {
    return (
      <button type={type} disabled className={classes} {...props}>
        {content}
      </button>
    );
  }
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  if (href) {
    const externalProps = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return (
      <a href={href} className={classes} {...externalProps} {...props}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  );
}
