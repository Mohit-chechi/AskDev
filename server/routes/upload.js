import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Ensure server/uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '';
    const cleanBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${cleanBase ? `-${cleanBase}` : ''}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB
  },
});

// Derive mediaType from mimetype
function deriveMediaType(mimetype, originalname = '') {
  const mime = (mimetype || '').toLowerCase();
  const name = (originalname || '').toLowerCase();

  if (mime === 'image/gif' || name.endsWith('.gif')) {
    return 'gif';
  }
  if (mime.startsWith('image/')) {
    return 'image';
  }
  if (mime.startsWith('video/')) {
    return 'video';
  }
  return 'doc';
}

// POST /api/upload - Accepts one file (up to 25MB)
router.post('/', upload.any(), (req, res) => {
  try {
    const file = req.files && req.files.length > 0 ? req.files[0] : req.file;
    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const mediaType = deriveMediaType(file.mimetype, file.originalname);
    const url = `/uploads/${file.filename}`;

    res.json({
      url,
      mediaType,
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
    });
  } catch (error) {
    console.error('[Upload POST /api/upload] Error:', error);
    res.status(500).json({ error: 'Failed to process file upload' });
  }
});

export default router;
