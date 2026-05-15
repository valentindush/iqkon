import sharp from 'sharp';
import type { PlatformSize } from './sizes';

export async function renderSvgToPng(
  svgBuffer: Buffer,
  size: PlatformSize,
  primaryColor: string
): Promise<Buffer> {
  const padding = size.padding ?? 0;
  const innerSize = Math.max(1, Math.round(size.width * (1 - padding * 2)));
  const offsetX = Math.round((size.width - innerSize) / 2);
  const offsetY = Math.round((size.height - innerSize) / 2);

  // Render SVG at inner size
  const rendered = await sharp(svgBuffer, { density: 300 })
    .resize(innerSize, innerSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  // Determine background
  let bg: sharp.Color = { r: 0, g: 0, b: 0, alpha: 0 };
  if (size.background === 'white') {
    bg = { r: 255, g: 255, b: 255, alpha: 1 };
  } else if (size.background === 'primary') {
    bg = parseHex(primaryColor);
  }

  // Composite onto canvas
  return sharp({
    create: {
      width: size.width,
      height: size.height,
      channels: 4,
      background: bg,
    },
  })
    .composite([{ input: rendered, top: offsetY, left: offsetX }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

function parseHex(hex: string): { r: number; g: number; b: number; alpha: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
    alpha: 1,
  };
}
