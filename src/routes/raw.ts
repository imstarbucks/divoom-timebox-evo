import { Router } from 'express';
import { TimeboxEvo } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

// POST /raw  body: { hex: "4505..." }
router.post('/', requireConnection, async (req, res) => {
  const { hex } = req.body as { hex?: string };
  if (!hex || !/^[0-9a-fA-F]+$/.test(hex)) {
    res.status(400).json({ error: 'hex is required and must be a valid hex string' });
    return;
  }
  try {
    const d = new TimeboxEvo().createRequest('raw');
    d.push(hex);
    await bluetooth.write(d.messages.asBinaryBuffer());
    res.json({ ok: true, hex });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as rawRouter };
