import mongoose from 'mongoose';

/**
 * Uploaded files (thumbnails, certificates) are stored in MongoDB GridFS,
 * bucket "uploads" → collections `uploads.files` + `uploads.chunks`.
 * Files therefore live with the rest of the data (e.g. in MongoDB Atlas) and
 * survive redeploys on hosts whose disks are temporary.
 */
const BUCKET_NAME = 'uploads';

/** Server-generated upload names: `<timestamp>-<16 hex>.<ext>` (see uploadController). */
export const UPLOAD_NAME_PATTERN = /^\d{10,16}-[a-f0-9]{16}\.(png|jpg|gif|webp|pdf)$/;

export const MIME_BY_EXTENSION = Object.freeze({
  png: 'image/png',
  jpg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  pdf: 'application/pdf',
});

const bucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: BUCKET_NAME });

/** Store a file. Resolves once it is fully written. */
export function saveFile(fileName, buffer, contentType) {
  return new Promise((resolve, reject) => {
    const upload = bucket().openUploadStream(fileName, { metadata: { contentType } });
    upload.once('finish', () => resolve(upload.id));
    upload.once('error', reject);
    upload.end(buffer);
  });
}

/** File document ({ _id, length, uploadDate, metadata }) or null. */
export async function findFile(fileName) {
  const [file] = await bucket().find({ filename: fileName }).limit(1).toArray();
  return file ?? null;
}

export const openFileStream = (file) => bucket().openDownloadStream(file._id);
