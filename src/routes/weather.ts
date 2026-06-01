import { Router } from 'express';
import { TempWeatherCommand } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

/**
 * POST /weather
 * body: {
 *   temperature: -127 to 128
 *   weather: 1-8  (WeatherType: 1=Clear,3=CloudDay,6=Rain,8=Snow — see TIMEBOX_CONST.WeatherType)
 * }
 */
router.post('/', requireConnection, async (req, res) => {
  const { temperature, weather } = req.body as {
    temperature?: number;
    weather?: number;
  };

  if (temperature === undefined || weather === undefined) {
    res.status(400).json({ error: 'temperature and weather are required' });
    return;
  }

  try {
    const d = new TempWeatherCommand({ temperature, weather: weather as never });
    await bluetooth.write(d.messages.asBinaryBuffer());
    res.json({ ok: true, temperature, weather });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as weatherRouter };
