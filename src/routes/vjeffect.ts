import { Router } from 'express';
import { VJEffectChannel } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

/**
 * POST /vjeffect
 * body: { type: 0-15 }
 * VJEffectType: 0=Sparkles,1=Lava,2=Fire,3=RainbowPolygons, ... (16 effects total)
 */
router.post('/', requireConnection, async (req, res) => {
  const { type } = req.body as { type?: number };
  if (type === undefined || type < 0 || type > 15) {
    res.status(400).json({ error: 'type must be a number 0–15' });
    return;
  }
  try {
    const d = new VJEffectChannel({ type: type as never });
    await bluetooth.write(d.messages.asBinaryBuffer());
    res.json({ ok: true, type });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as vjeffectRouter };
