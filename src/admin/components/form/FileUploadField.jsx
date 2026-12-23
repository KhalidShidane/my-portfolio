import { useRef, useState } from 'react';
import {
  CircleAlert,
  ExternalLink,
  FileText,
  ImageOff,
  Trash2,
  Upload,
  LoaderCircle,
} from 'lucide-react';
import { Button } from '@/components/common';
import { adminApi } from '@/services/adminApi';
import { cn } from '@/utils';
import { optimizeImage } from '../../utils/optimizeImage';
import { CONTROL, controlBorder } from './fieldStyles';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const KINDS = {
  image: { accept: IMAGE_TYPES, label: 'Upload image', hint: 'JPEG, PNG, WebP or GIF' },
  document: {
    accept: [...IMAGE_TYPES, 'application/pdf'],
    label: 'Upload file',
    hint: 'PDF, JPEG, PNG, WebP or GIF',
  },
};
const MAX_MB = 5;

const isPdf = (url) => /\.pdf($|[?#])/i.test(url ?? '');

/**
 * File field: upload from the computer (stored by the API) or paste a link.
 * `kind="image"` accepts images only; `kind="document"` also accepts PDFs.
 * The value is the file URL, e.g. /api/uploads/1732….pdf or https://…
 */
export default function FileUploadField({ id, value, onChange, error, kind = 'image', ...aria }) {
  const { accept, label, hint } = KINDS[kind] ?? KINDS.image;
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);

  const chooseFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow choosing the same file again
    if (!file) return;
    if (!accept.includes(file.type)) {
      setUploadError(`Please choose a ${hint} file.`);
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setUploadError(`The file is too large. Maximum size is ${MAX_MB} MB.`);
      return;
    }

    setUploading(true);
    setUploadError('');
    try {
      // Photos are resized/compressed first (big phone photos become ~100–300 KB).
      const { url } = await adminApi.uploadFile(await optimizeImage(file));
      setPreviewFailed(false);
      onChange(url);
    } catch (err) {
      setUploadError(err.message || 'The upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const preview = (() => {
    if (!value) return <ImageOff aria-hidden="true" className="size-6 text-subtle" />;
    if (isPdf(value))
      return (
        <span className="flex flex-col items-center gap-1 text-xs text-muted">
          <FileText aria-hidden="true" className="size-7 text-accent-bright" />
          PDF document
        </span>
      );
    if (previewFailed) return <ExternalLink aria-hidden="true" className="size-6 text-subtle" />;
    return (
      <img
        src={value}
        alt="Preview"
        className="h-full w-full object-cover"
        onError={() => setPreviewFailed(true)}
      />
    );
  })();

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid aspect-16/10 w-40 shrink-0 place-items-center overflow-hidden rounded-xl border border-line-strong bg-deep/70">
          {preview}
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept={accept.join(',')}
            onChange={chooseFile}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
          <Button
            size="sm"
            variant="secondary"
            icon={uploading ? LoaderCircle : Upload}
            iconPosition="left"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className={uploading ? '[&_svg]:animate-spin' : undefined}
          >
            {uploading ? 'Uploading…' : label}
          </Button>
          {value && (
            <Button
              size="sm"
              variant="ghost"
              icon={ExternalLink}
              iconPosition="left"
              href={value}
              external
            >
              Open
            </Button>
          )}
          {value && (
            <Button
              size="sm"
              variant="danger-ghost"
              icon={Trash2}
              iconPosition="left"
              disabled={uploading}
              onClick={() => {
                onChange('');
                setPreviewFailed(false);
              }}
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      <input
        id={id}
        type="text"
        inputMode="url"
        value={value}
        onChange={(e) => {
          setPreviewFailed(false);
          onChange(e.target.value);
        }}
        placeholder="…or paste a link (https://…)"
        className={cn(CONTROL, controlBorder(error))}
        {...aria}
      />

      {uploadError && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-red-300">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {uploadError}
        </p>
      )}
      <p className="text-xs text-subtle">
        {hint} · up to {MAX_MB} MB
      </p>
    </div>
  );
}
