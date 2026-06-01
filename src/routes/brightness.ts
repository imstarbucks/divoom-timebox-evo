import { Router } from 'express';
import { BrightnessCommand } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

// POST /brightness  body: { brightness: 0-100 }
router.post('/', requireConnection, async (req, res) => {
  const { brightness } = req.body as { brightness?: number };
  if (brightness === undefined || brightness < 0 || brightness > 100) {
    res.status(400).json({ error: 'brightness must be a number 0–100' });
    return;
  }
  try {
    const d = new BrightnessCommand({ brightness });
    await bluetooth.write(d.messages.asBinaryBuffer());
    res.json({ ok: true, brightness });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as brightnessRouter };
