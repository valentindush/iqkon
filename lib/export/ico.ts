import sharp from 'sharp';
import toIco from 'to-ico';
import { ICO_SIZES } from './sizes';

export async function generateIco(svgBuffer: Buffer): Promise<Buffer> {
  const pngs = await Promise.all(
    ICO_SIZES.map((size) =>
      sharp(svgBuffer, { density: 300 })
        .resize(size, size, {
          fit: 'contain',
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        })
        .png()
        .toBuffer()
    )
  );
  return toIco(pngs) as Promise<Buffer>;
}
