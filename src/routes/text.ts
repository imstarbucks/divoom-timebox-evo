import { Router } from 'express';
import { DisplayText } from 'node-divoom-timebox-evo';
import { bluetooth } from '../bluetooth';
import { requireConnection } from '../middleware';

const router = Router();

const PALETTES = ['TEXT_ON_BACKGROUND', 'BLACK_ON_RAINBOW', 'BLACK_ON_CMY_RAINBOW'] as const;
const ANIMATIONS = ['STATIC', 'UNI_GRADIENT', 'HORIZONTAL_GRADIENT', 'VERTICAL_GRADIENT'] as const;

type PaletteName = typeof PALETTES[number];
type AnimationName = typeof ANIMATIONS[number];

const PALETTE_MAP: Record<PaletteName, string> = {
  TEXT_ON_BACKGROUND:  'PALETTE_TEXT_ON_BACKGROUND',
  BLACK_ON_RAINBOW:    'PALETTE_BLACK_ON_RAINBOW',
  BLACK_ON_CMY_RAINBOW:'PALETTE_BLACK_ON_CMY_RAINBOW',
};

const ANIM_MAP: Record<AnimationName, string> = {
  STATIC:              'ANIM_STATIC_BACKGROUND',
  UNI_GRADIENT:        'ANIM_UNI_GRADIANT_BACKGROUND',
  HORIZONTAL_GRADIENT: 'ANIM_HORIZONTAL_GRADIANT_BACKGROUND',
  VERTICAL_GRADIENT:   'ANIM_VERTICAL_GRADIANT_BACKGROUND',
};

/**
 * POST /text
 * body: {
 *   text: string
 *   palette?: "TEXT_ON_BACKGROUND" | "BLACK_ON_RAINBOW" | "BLACK_ON_CMY_RAINBOW"
 *   animation?: "STATIC" | "UNI_GRADIENT" | "HORIZONTAL_GRADIENT" | "VERTICAL_GRADIENT"
 *   frames?: number  (default 512, animation loops at 30fps in background)
 * }
 * Returns 202 immediately — animation runs in background.
 */
router.post('/', requireConnection, (req, res) => {
  const { text, palette, animation, frames = 512 } = req.body as {
    text?: string;
    palette?: PaletteName;
    animation?: AnimationName;
    frames?: number;
  };

  if (!text) {
    res.status(400).json({ error: 'text is required' });
    return;
  }

  const d = new DisplayText({ text });

  if (palette && PALETTE_MAP[palette]) {
    d.paletteFn = (d as never)[PALETTE_MAP[palette]];
  }
  if (animation && ANIM_MAP[animation]) {
    d.animFn = (d as never)[ANIM_MAP[animation]];
  }

  const header = d.messages.asBinaryBuffer();
  const nextFrame = () => d.getNextAnimationFrame().asBinaryBuffer();

  // Fire-and-forget — aborts if a new animation starts
  bluetooth.sendAnimation(header, nextFrame, frames).catch(() => {});

  res.status(202).json({ ok: true, text, frames });
});

export { router as textRouter };
