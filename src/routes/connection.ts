import { Router } from 'express';
import { bluetooth } from '../bluetooth';

const router = Router();

router.get('/status', (_req, res) => {
  res.json({
    connected: bluetooth.isConnected,
    address: bluetooth.connectedAddress,
  });
});

router.post('/connect', async (req, res) => {
  const { address } = req.body as { address?: string };
  if (!address) {
    res.status(400).json({ error: 'address is required' });
    return;
  }
  if (bluetooth.isConnected) {
    res.status(409).json({ error: 'already connected', address: bluetooth.connectedAddress });
    return;
  }
  try {
    await bluetooth.connect(address);
    res.json({ connected: true, address });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.post('/disconnect', (_req, res) => {
  bluetooth.disconnect();
  res.json({ connected: false });
});

export { router as connectionRouter };
