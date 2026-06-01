# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm install         # install deps — applies patch to bluetooth-serial-port automatically
npm run dev          # run with ts-node + nodemon (hot reload)
npm run build        # compile TypeScript → dist/
npm start            # run compiled output
npm run lint         # type-check without emitting
```

## Architecture

A thin Express REST API that bridges HTTP requests to the Divoom Timebox EVO over Bluetooth serial.

**Two external libraries do the real work:**
- `node-divoom-timebox-evo` — encodes commands into the device's binary protocol. Entry point: `new TimeboxEvo().createRequest(type)`, which returns a typed channel/command object. Call `d.messages.asBinaryBuffer()` to get `Buffer[]` ready to send.
- `bluetooth-serial-port@2` — native BT serial transport. v2 is required; v3 dropped macOS support.

**Key files:**
- `src/bluetooth.ts` — singleton `bluetooth` class wrapping the BT serial port. All routes import this singleton. `sendAnimation()` manages a cancel-able frame loop for text animations (fires in background, new call aborts the previous).
- `src/middleware.ts` — `requireConnection` guard used by all device-control routes.
- `src/index.ts` — Express app wiring.
- `src/routes/` — one file per endpoint group.

## API surface

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/devices` | Scan for BT devices (10s timeout) |
| GET | `/status` | Connection status |
| POST | `/connect` | `{ address }` — connect to MAC address |
| POST | `/disconnect` | Drop connection |
| POST | `/brightness` | `{ brightness: 0–100 }` |
| POST | `/time` | `{ type?, color?, showTime?, showWeather?, showTemp?, showCalendar? }` |
| POST | `/lightning` | `{ type?: 0–4, color?, brightness?, power? }` |
| POST | `/scoreboard` | `{ red: 0–999, blue: 0–999 }` |
| POST | `/weather` | `{ temperature: -127–128, weather: 1–8 }` |
| POST | `/text` | `{ text, palette?, animation?, frames? }` — returns 202, streams in background |
| POST | `/image` | multipart `image` field (PNG/GIF 16×16) |
| POST | `/vjeffect` | `{ type: 0–15 }` |
| POST | `/raw` | `{ hex: "..." }` — raw protocol hex string |

## Enum reference

These come from `TIMEBOX_CONST` in `node-divoom-timebox-evo`:

- **WeatherType**: `Clear=1`, `CloudDay=3`, `Rain=6`, `Snow=8`
- **LightningType**: `0=PlainColor`, `1=Love`, `2=Plants`, `3=NoMosquitto`, `4=Sleeping`
- **VJEffectType**: 0–15 (Sparkles, Lava, Fire, RainbowPolygons, …)
- **TimeDisplayType**: 0–5

## Notes

- The bluetooth module is a native addon — `pnpm install` compiles it. Requires Xcode Command Line Tools (`xcode-select --install`).
- `bluetooth-serial-port@2.2.7` has V8 API incompatibilities with Node 22+. A patch in `patches/bluetooth-serial-port@2.2.7.patch` fixes `DeviceINQ.mm` and `BTSerialPortBinding.mm`. It is applied automatically by pnpm on install — do not edit `node_modules` directly.
- Text animation (`POST /text`) returns `202` immediately and streams frames at 30fps in the background. Sending any new command cancels it.
- Image files must be 16×16 px. The library auto-detects PNG vs GIF by file extension.
