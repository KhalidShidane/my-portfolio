import { Badge } from '@/components/common';

/** Title cell for admin tables: primary text, optional muted line, and a "Sample" badge. */
export function Title({ item, primary, secondary }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-medium text-heading">
        {primary}
        {item.isSample && <Badge className="ml-2 align-middle">Sample</Badge>}
      </p>
      {secondary && <p className="mt-0.5 truncate text-xs text-subtle">{secondary}</p>}
    </div>
  );
}
