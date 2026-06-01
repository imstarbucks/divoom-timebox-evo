import { Router } from 'express';
import multer from 'multer';
import os from 'os';
import fs from 'fs';
import path from 'path';
import { DisplayAnimation } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();
const upload = multer({ dest: os.tmpdir() });

/**
 * POST /image
 * multipart/form-data, field name: "image" (PNG or GIF)
 * Uploads a 16x16 image/animation to the device.
 */
router.post('/', requireConnection, upload.single('image'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'image file is required (field: "image")' });
    return;
  }

  // The divoom library detects format by file extension
  const ext = req.file.mimetype === 'image/gif' ? '.gif' : '.png';
  const filePath = req.file.path + ext;

  try {
    fs.renameSync(req.file.path, filePath);
    const d = new DisplayAnimation();
    const result = await d.read(filePath);
    await bluetooth.write((result as { asBinaryBuffer(): Buffer[] }).asBinaryBuffer());
    res.json({ ok: true, filename: req.file.originalname });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  } finally {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
});

export { router as imageRouter };
