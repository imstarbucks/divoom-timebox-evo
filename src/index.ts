import express from 'express';
import { bluetooth } from './bluetooth';
import { devicesRouter } from './routes/devices';
import { connectionRouter } from './routes/connection';
import { brightnessRouter } from './routes/brightness';
import { timeRouter } from './routes/time';
import { lightningRouter } from './routes/lightning';
import { scoreboardRouter } from './routes/scoreboard';
import { weatherRouter } from './routes/weather';
import { textRouter } from './routes/text';
import { imageRouter } from './routes/image';
import { vjeffectRouter } from './routes/vjeffect';
import { rawRouter } from './routes/raw';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    bluetooth: {
      connected: bluetooth.isConnected,
      address: bluetooth.connectedAddress ?? null,
    },
    uptime: Math.floor(process.uptime()),
    routes: [
      'GET  /health',
      'GET  /devices',
      'GET  /status',
      'POST /connect        { address }',
      'POST /disconnect',
      'POST /brightness     { brightness: 0-100 }',
      'POST /time           { type?, color?, showTime?, showWeather?, showTemp?, showCalendar? }',
      'POST /lightning      { type?: 0-4, color?, brightness?, power? }',
      'POST /scoreboard     { red: 0-999, blue: 0-999 }',
      'POST /weather        { temperature: -127-128, weather: 1-8 }',
      'POST /text           { text, palette?, animation?, frames? }',
      'POST /image          multipart: image (PNG/GIF 16x16)',
      'POST /vjeffect       { type: 0-15 }',
      'POST /raw            { hex }',
    ],
  });
});

app.use('/devices', devicesRouter);
app.use('/', connectionRouter);
app.use('/brightness', brightnessRouter);
app.use('/time', timeRouter);
app.use('/lightning', lightningRouter);
app.use('/scoreboard', scoreboardRouter);
app.use('/weather', weatherRouter);
app.use('/text', textRouter);
app.use('/image', imageRouter);
app.use('/vjeffect', vjeffectRouter);
app.use('/raw', rawRouter);

const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => {
  console.log(`Divoom Timebox EVO API running on http://localhost:${PORT}`);
});
