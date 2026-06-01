import { Router } from 'express';
import { TimeChannel } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

/**
 * POST /time
 * body: {
 *   type?: 0-5   (TimeDisplayType: 0=FullScreen,1=Rainbow,2=WithBox,3=NoSeconds,4=Alarm,5=?)
 *   color?: string  (hex color, e.g. "#ff0000")
 *   showTime?: boolean
 *   showWeather?: boolean
 *   showTemp?: boolean
 *   showCalendar?: boolean
 * }
 */
router.post('/', requireConnection, async (req, res) => {
  const { type, color, showTime, showWeather, showTemp, showCalendar } =
    req.body as {
      type?: number;
      color?: string;
      showTime?: boolean;
      showWeather?: boolean;
      showTemp?: boolean;
      showCalendar?: boolean;
    };

  try {
    const d = new TimeChannel({
      ...(type !== undefined && { type: type as never }),
      ...(color !== undefined && { color }),
      ...(showTime !== undefined && { showTime }),
      ...(showWeather !== undefined && { showWeather }),
      ...(showTemp !== undefined && { showTemp }),
      ...(showCalendar !== undefined && { showCalendar }),
    });
    await bluetooth.write(d.messages.asBinaryBuffer());
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export { router as timeRouter };
