import { Award, ExternalLink, FileText } from 'lucide-react';
import { Badge, Button, SpotlightCard } from '@/components/common';
import { cn } from '@/utils';
import { credentialKind } from '@/utils/credential';

/** Cover area: the certificate image itself, or a styled tile for PDFs/links. */
function CertificateCover({ item, kind }) {
  if (kind === 'image') {
    return (
      <img
        src={item.credentialUrl}
        alt={`Certificate: ${item.qualification}`}
        width="640"
        height="400"
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 ease-cinematic group-hover:scale-105"
      />
    );
  }

  const CoverIcon = kind === 'pdf' ? FileText : Award;
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-3 bg-linear-to-br from-accent/25 via-deep to-cyan/15">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgb(148_163_184/0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgb(148_163_184/0.08)_1px,transparent_1px)] bg-size-[28px_28px] transition-transform duration-700 ease-cinematic group-hover:scale-110"
      />
      <span className="relative grid size-16 place-items-center rounded-2xl border border-line-strong surface-glass transition-transform duration-500 ease-cinematic group-hover:-translate-y-1 group-hover:scale-110">
        <CoverIcon aria-hidden="true" className="size-7 text-cyan" />
      </span>
      <span className="relative font-mono text-xs text-muted">
        {kind === 'pdf' ? 'PDF certificate' : 'Certificate'}
      </span>
    </div>
  );
}

/** Certificate shown as a card, in the same style as project cards. */
export default function CertificateCard({ item }) {
  const kind = credentialKind(item.credentialUrl);
  const headingId = `certificate-${item.id}`;
  const actionLabel = kind === 'pdf' ? 'View PDF' : kind === 'link' ? 'Verify' : 'View certificate';

  return (
    <article aria-labelledby={headingId} className="h-full">
      <SpotlightCard padding="none" className="group flex h-full flex-col">
        <div className={cn('relative aspect-16/10 overflow-hidden border-b border-line')}>
          {kind === 'none' ? (
            <CertificateCover item={item} kind="none" />
          ) : (
            <a
              href={item.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={-1}
              aria-hidden="true"
              className="block h-full"
            >
              <CertificateCover item={item} kind={kind} />
            </a>
          )}
          <span className="absolute top-4 left-4 flex gap-2">
            <Badge tone="overlay">{item.duration}</Badge>
            {item.isSample && <Badge tone="overlay">Sample</Badge>}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h4 id={headingId} className="text-lg font-semibold">
            {item.qualification}
          </h4>
          <p className="mt-1 text-sm text-accent-bright">{item.institution}</p>
          {item.field && <p className="mt-1 text-sm text-muted">{item.field}</p>}
          {item.description && (
            <p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p>
          )}

          {kind !== 'none' && (
            <div className="mt-auto pt-6">
              <Button
                href={item.credentialUrl}
                external
                size="sm"
                variant="secondary"
                icon={kind === 'pdf' ? FileText : ExternalLink}
                iconPosition="left"
                aria-label={`${actionLabel}: ${item.qualification} (opens in a new tab)`}
              >
                {actionLabel}
              </Button>
            </div>
          )}
        </div>
      </SpotlightCard>
    </article>
  );
}
