import multer from 'multer';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import { ApiError } from './error.js';

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new ApiError(400, 'Only image files are allowed'));
    }
    cb(null, true);
  },
});

export async function uploadImageBuffer(buffer, folder = 'beauty-bliss') {
  if (!isCloudinaryConfigured) {
    throw new ApiError(503, 'Cloudinary is not configured. Provide an image URL instead.');
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', transformation: [{ quality: 'auto', fetch_format: 'auto' }] },
      (error, result) => (error ? reject(new ApiError(500, error.message)) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });
}

export default upload;
