import { Router } from 'express';
import { ScoreBoardChannel } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

// POST /scoreboard  body: { red: 0-999, blue: 0-999 }
router.post('/', requireConnection, async (req, res) => {
  const { red, blue } = req.body as { red?: number; blue?: number };
  if (red === undefined || blue === undefined) {
    res.status(400).json({ error: 'red and blue scores are required' });
    return;
  }
  try {
    const d = new ScoreBoardChannel({ red, blue });
    await bluetooth.write(d.messages.asBinaryBuffer());
    res.json({ ok: true, red, blue });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as scoreboardRouter };
