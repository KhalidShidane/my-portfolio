import { cn } from '@/utils';

/** Horizontally centred, responsive content width. */
export default function Container({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cn('mx-auto w-full max-w-content px-5 sm:px-8 lg:px-12', className)} {...props}>
      {children}
    </Tag>
  );
}
