import { Router } from 'express';
import { bluetooth } from '../bluetooth';

const router = Router();

// GET /devices — scan for nearby Bluetooth devices (waits up to 10s)
router.get('/', async (_req, res) => {
  try {
    const devices = await bluetooth.scan();
    res.json({ devices });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as devicesRouter };
