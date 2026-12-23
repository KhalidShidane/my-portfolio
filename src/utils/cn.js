/**
 * Join class names, skipping falsy values.
 * cn('px-4', isActive && 'text-accent', undefined) -> 'px-4 text-accent'
 */
export function cn(...classes) {
  return classes.flat(Infinity).filter(Boolean).join(' ');
}
