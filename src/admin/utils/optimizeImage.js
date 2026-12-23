const MAX_DIMENSION = 1600;
const QUALITY = 0.85;
// GIFs may be animated and PDFs are documents — both are uploaded unchanged.
const RESIZABLE = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Shrink a photo in the browser before uploading: longest side ≤ 1600 px, re-encoded
 * as WebP. Returns the original file when it is not resizable or would not get smaller.
 */
export async function optimizeImage(file) {
  if (!RESIZABLE.has(file.type) || typeof createImageBitmap !== 'function') return file;

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file; // undecodable — let the server reject or accept it as is
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', QUALITY));
  if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.\w+$/, '.webp'), { type: 'image/webp' });
}
