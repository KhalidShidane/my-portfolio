import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/common';
import { GithubIcon } from '@/components/common/BrandIcons';
import { hasValue } from '@/utils';

/** GitHub + Live Demo buttons; disabled (with explanation) until URLs are set. */
export default function ProjectLinks({ project, size = 'sm', className }) {
  const links = [
    {
      key: 'github',
      label: 'GitHub',
      url: project.githubUrl,
      icon: GithubIcon,
      variant: 'secondary',
    },
    {
      key: 'live',
      label: 'Live Demo',
      url: project.liveDemoUrl,
      icon: ExternalLink,
      variant: 'primary',
    },
  ];

  return (
    <div className={className ?? 'flex flex-wrap gap-3'}>
      {links.map(({ key, label, url, icon, variant }) => {
        const available = hasValue(url);
        return (
          <Button
            key={key}
            size={size}
            variant={variant}
            icon={icon}
            iconPosition="left"
            href={available ? url : undefined}
            external
            disabled={!available}
            title={available ? undefined : `${label} link not added yet`}
            aria-label={`${label} for ${project.title}${available ? ' (opens in a new tab)' : ' (not available yet)'}`}
          >
            {label}
          </Button>
        );
      })}
    </div>
  );
}
