/**
 * Identify an uploaded image or PDF by its first bytes ("magic numbers"), ignoring the
 * Content-Type the client claims. SVG is intentionally not allowed (it can contain scripts).
 * @returns {{ ext: string, mime: string } | null}
 */
export function detectImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  const hex = buffer.subarray(0, 12).toString('hex');
  const ascii = buffer.subarray(0, 12).toString('latin1');

  if (hex.startsWith('ffd8ff')) return { ext: 'jpg', mime: 'image/jpeg' };
  if (hex.startsWith('89504e470d0a1a0a')) return { ext: 'png', mime: 'image/png' };
  if (ascii.startsWith('GIF87a') || ascii.startsWith('GIF89a'))
    return { ext: 'gif', mime: 'image/gif' };
  if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP')
    return { ext: 'webp', mime: 'image/webp' };
  if (ascii.startsWith('%PDF-')) return { ext: 'pdf', mime: 'application/pdf' };
  return null;
}

export const UPLOAD_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);
