# Divoom Timebox EVO API

A local REST API to control the [Divoom Timebox EVO](https://divoom.com/products/divoom-timebox-evo) pixel speaker over Bluetooth from any HTTP client.

## How it works

The device connects via **classic Bluetooth (RFCOMM)** — no Wi-Fi or IP address needed. You need its **Bluetooth MAC address** (`XX:XX:XX:XX:XX:XX`).

1. Pair the device with your Mac via System Settings → Bluetooth
2. Start the API server
3. Call `GET /devices` to scan and find the MAC address
4. Call `POST /connect` with the MAC address to open the connection
5. Use any control endpoint to send commands

Internally, [`node-divoom-timebox-evo`](https://github.com/RomRider/node-divoom-timebox-evo) encodes commands into the device's binary protocol, and [`bluetooth-serial-port`](https://github.com/eelcocramer/node-bluetooth-serial-port) sends them over the BT serial connection.

## Setup

Requires Xcode Command Line Tools for the native Bluetooth addon:

```bash
xcode-select --install
```

Install dependencies and build the native module:

```bash
pnpm install
```

Create a `.env` file:

```bash
PORT=9999
```

## Running

```bash
pnpm run dev      # development (hot reload)
pnpm run build    # compile TypeScript
pnpm start        # run compiled output
```

## API Reference

### Health & Connection

| Method | Path | Body | Description |
|--------|------|------|-------------|
| `GET` | `/health` | — | Server status, BT connection state, all routes |
| `GET` | `/devices` | — | Scan for nearby Bluetooth devices (10s) |
| `GET` | `/status` | — | Current BT connection state |
| `POST` | `/connect` | `{ address }` | Connect to device by MAC address |
| `POST` | `/disconnect` | — | Close BT connection |

### Device Control

All control endpoints require an active BT connection — call `POST /connect` first.

| Method | Path | Body | Description |
|--------|------|------|-------------|
| `POST` | `/brightness` | `{ brightness: 0–100 }` | Set display brightness |
| `POST` | `/time` | `{ type?, color?, showTime?, showWeather?, showTemp?, showCalendar? }` | Time channel |
| `POST` | `/lightning` | `{ type?: 0–4, color?, brightness?, power? }` | Lighting mode |
| `POST` | `/scoreboard` | `{ red: 0–999, blue: 0–999 }` | Scoreboard display |
| `POST` | `/weather` | `{ temperature: -127–128, weather: 1–8 }` | Temperature & weather |
| `POST` | `/text` | `{ text, palette?, animation?, frames? }` | Scrolling text (streams in background, returns 202) |
| `POST` | `/image` | multipart `image` field (PNG/GIF 16×16) | Display image or animation |
| `POST` | `/vjeffect` | `{ type: 0–15 }` | VJ visual effect |
| `POST` | `/raw` | `{ hex: "..." }` | Raw protocol hex string |

### Enum values

**`/lightning` type:** `0`=PlainColor, `1`=Love, `2`=Plants, `3`=NoMosquitto, `4`=Sleeping

**`/weather` weather:** `1`=Clear, `3`=CloudDay, `6`=Rain, `8`=Snow

**`/time` type:** `0`=FullScreen, `1`=Rainbow, `2`=WithBox, `3`=NoSeconds, `4`=Alarm

**`/vjeffect` type:** `0`–`15` (Sparkles, Lava, Fire, RainbowPolygons, and 12 more)

### Example

```bash
# Connect
curl -X POST http://localhost:9999/connect \
  -H "Content-Type: application/json" \
  -d '{ "address": "XX:XX:XX:XX:XX:XX" }'

# Set brightness to 80%
curl -X POST http://localhost:9999/brightness \
  -H "Content-Type: application/json" \
  -d '{ "brightness": 80 }'

# Show scrolling text
curl -X POST http://localhost:9999/text \
  -H "Content-Type: application/json" \
  -d '{ "text": "Hello!", "animation": "HORIZONTAL_GRADIENT" }'
```

## Notes

- `bluetooth-serial-port@2.2.7` requires a source patch to compile on Node 22+. The patch is committed to `patches/` and applied automatically by pnpm on install.
- Text animation (`POST /text`) returns `202 Accepted` immediately and streams 30fps frames in the background. Any new command cancels the current animation.
- Images must be 16×16 px. PNG and GIF are both supported.
