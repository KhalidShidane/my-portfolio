import { hasValue } from './placeholder';

const IMAGE_FILE = /\.(jpe?g|png|webp|gif)($|[?#])/i;
const PDF_FILE = /\.pdf($|[?#])/i;

/** What kind of credential file/link a certificate has. */
export function credentialKind(url) {
  if (!hasValue(url)) return 'none';
  if (IMAGE_FILE.test(url)) return 'image';
  if (PDF_FILE.test(url)) return 'pdf';
  return 'link';
}
