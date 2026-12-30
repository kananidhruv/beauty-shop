import { asyncHandler } from '../utils/error.js';
import { uploadImageBuffer } from '../utils/upload.js';

export const uploadImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) {
    return res.status(400).json({ success: false, message: 'No image files uploaded' });
  }
  const urls = await Promise.all(
    files.map((file) => uploadImageBuffer(file.buffer, 'beauty-bliss/products'))
  );
  res.json({ success: true, urls, message: `${urls.length} image(s) uploaded` });
});
