import { Router } from 'express';
import { LightningChannel } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

/**
 * POST /lightning
 * body: {
 *   type?: 0-4  (LightningType: 0=PlainColor,1=Love,2=Plants,3=NoMosquitto,4=Sleeping)
 *   color?: string  (hex color, used when type=0)
 *   brightness?: 0-100
 *   power?: boolean
 * }
 */
router.post('/', requireConnection, async (req, res) => {
  const { type, color, brightness, power } = req.body as {
    type?: number;
    color?: string;
    brightness?: number;
    power?: boolean;
  };

  try {
    const d = new LightningChannel({
      ...(type !== undefined && { type: type as never }),
      ...(color !== undefined && { color }),
      ...(brightness !== undefined && { brightness }),
      ...(power !== undefined && { power }),
    });
    await bluetooth.write(d.messages.asBinaryBuffer());
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as lightningRouter };
