/** Text normalisation shared by the API and the admin UI. Pure JS, browser-safe. */

// C0/C1 control characters except tab (\t) and newline (\n).
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
// Zero-width and bidi-override characters often used for spoofing.
const INVISIBLE_CHARS = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;

/**
 * Normalise user-supplied text before validation/storage.
 * Output is stored as plain text; it is escaped at render time (React does this),
 * so HTML is intentionally NOT entity-encoded here (that would double-escape).
 */
export function cleanText(value, { multiline = false } = {}) {
  let text = String(value)
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(CONTROL_CHARS, '')
    .replace(INVISIBLE_CHARS, '');

  text = multiline
    ? text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n')
    : text.replace(/\s+/g, ' ');

  return text.trim();
}
