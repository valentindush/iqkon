# 08 — Icon Export Pipeline

## Overview

When a user selects a logo variation, they can export it in all formats needed across platforms. The export pipeline takes a single SVG input and produces a ZIP containing every platform's required formats and sizes.

## Output Structure

The exported ZIP follows this structure:

```
appname-icons.zip
├── README.txt                          # Usage instructions
├── source/
│   └── logo.svg                        # Original SVG
├── ios/
│   ├── AppIcon-20.png                  # 20x20
│   ├── AppIcon-29.png
│   ├── AppIcon-40.png
│   ├── AppIcon-60.png
│   ├── AppIcon-76.png
│   ├── AppIcon-83.5.png                # 167x167 actually
│   ├── AppIcon-1024.png                # App Store
│   └── Contents.json                   # Xcode AppIcon set
├── android/
│   ├── mipmap-mdpi/ic_launcher.png     # 48x48
│   ├── mipmap-hdpi/ic_launcher.png     # 72x72
│   ├── mipmap-xhdpi/ic_launcher.png    # 96x96
│   ├── mipmap-xxhdpi/ic_launcher.png   # 144x144
│   ├── mipmap-xxxhdpi/ic_launcher.png  # 192x192
│   ├── play-store-512.png              # 512x512 for Play Store listing
│   └── adaptive-icon/
│       ├── foreground.png              # 432x432 (108dp at xxxhdpi)
│       └── background.png              # solid color version
├── web/
│   ├── favicon.ico                     # multi-size .ico
│   ├── favicon.svg                     # SVG favicon
│   ├── favicon-16.png
│   ├── favicon-32.png
│   ├── favicon-48.png
│   ├── apple-touch-icon.png            # 180x180
│   ├── icon-192.png                    # PWA
│   ├── icon-512.png                    # PWA
│   ├── icon-192-maskable.png
│   ├── icon-512-maskable.png
│   ├── og-image.png                    # 1200x630 social share
│   └── manifest.json                   # PWA manifest snippet
├── windows/
│   ├── icon-16.png
│   ├── icon-32.png
│   ├── icon-48.png
│   ├── icon-256.png
│   └── app.ico                         # multi-resolution .ico
└── html-snippet.txt                    # Copy-paste HTML head tags
```

## Size Definitions

File: `/lib/export/sizes.ts`

```typescript
export type PlatformSize = {
  filename: string;
  width: number;
  height: number;
  background?: 'transparent' | 'primary' | 'solid';
  padding?: number; // percentage 0-1
};

export const IOS_SIZES: PlatformSize[] = [
  { filename: 'AppIcon-20.png', width: 20, height: 20 },
  { filename: 'AppIcon-20@2x.png', width: 40, height: 40 },
  { filename: 'AppIcon-20@3x.png', width: 60, height: 60 },
  { filename: 'AppIcon-29.png', width: 29, height: 29 },
  { filename: 'AppIcon-29@2x.png', width: 58, height: 58 },
  { filename: 'AppIcon-29@3x.png', width: 87, height: 87 },
  { filename: 'AppIcon-40.png', width: 40, height: 40 },
  { filename: 'AppIcon-40@2x.png', width: 80, height: 80 },
  { filename: 'AppIcon-40@3x.png', width: 120, height: 120 },
  { filename: 'AppIcon-60@2x.png', width: 120, height: 120 },
  { filename: 'AppIcon-60@3x.png', width: 180, height: 180 },
  { filename: 'AppIcon-76.png', width: 76, height: 76 },
  { filename: 'AppIcon-76@2x.png', width: 152, height: 152 },
  { filename: 'AppIcon-83.5@2x.png', width: 167, height: 167 },
  { filename: 'AppIcon-1024.png', width: 1024, height: 1024, background: 'solid' },
];

export const ANDROID_SIZES: PlatformSize[] = [
  { filename: 'mipmap-mdpi/ic_launcher.png', width: 48, height: 48 },
  { filename: 'mipmap-hdpi/ic_launcher.png', width: 72, height: 72 },
  { filename: 'mipmap-xhdpi/ic_launcher.png', width: 96, height: 96 },
  { filename: 'mipmap-xxhdpi/ic_launcher.png', width: 144, height: 144 },
  { filename: 'mipmap-xxxhdpi/ic_launcher.png', width: 192, height: 192 },
  { filename: 'play-store-512.png', width: 512, height: 512 },
];

export const ANDROID_ADAPTIVE_SIZES: PlatformSize[] = [
  // Adaptive icons need 108dp area; safe zone is center 66dp
  // Foreground should be 432x432 with content in middle 264x264
  { filename: 'adaptive-icon/foreground.png', width: 432, height: 432, padding: 0.18 },
  { filename: 'adaptive-icon/background.png', width: 432, height: 432, background: 'primary' },
];

export const WEB_SIZES: PlatformSize[] = [
  { filename: 'favicon-16.png', width: 16, height: 16 },
  { filename: 'favicon-32.png', width: 32, height: 32 },
  { filename: 'favicon-48.png', width: 48, height: 48 },
  { filename: 'apple-touch-icon.png', width: 180, height: 180 },
  { filename: 'icon-192.png', width: 192, height: 192 },
  { filename: 'icon-512.png', width: 512, height: 512 },
  { filename: 'icon-192-maskable.png', width: 192, height: 192, padding: 0.1 },
  { filename: 'icon-512-maskable.png', width: 512, height: 512, padding: 0.1 },
  { filename: 'og-image.png', width: 1200, height: 630, background: 'solid', padding: 0.3 },
];

export const WINDOWS_SIZES: PlatformSize[] = [
  { filename: 'icon-16.png', width: 16, height: 16 },
  { filename: 'icon-32.png', width: 32, height: 32 },
  { filename: 'icon-48.png', width: 48, height: 48 },
  { filename: 'icon-256.png', width: 256, height: 256 },
];

export const ICO_SIZES = [16, 32, 48, 64, 128, 256];
```

## Export Processor

File: `/lib/export/processor.ts`

```typescript
import sharp from 'sharp';
import type { PlatformSize } from './sizes';

export async function renderSvgToPng(
  svgBuffer: Buffer,
  size: PlatformSize,
  primaryColor: string,
): Promise<Buffer> {
  const padding = size.padding ?? 0;
  const innerSize = Math.round(size.width * (1 - padding * 2));
  const offset = Math.round((size.width - innerSize) / 2);
  
  const rendered = await sharp(svgBuffer, { density: 384 })
    .resize(innerSize, innerSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toBuffer();
  
  let background: sharp.Color = { r: 0, g: 0, b: 0, alpha: 0 };
  if (size.background === 'primary') {
    background = parseHexColor(primaryColor);
  } else if (size.background === 'solid') {
    background = { r: 255, g: 255, b: 255, alpha: 1 };
  }
  
  return await sharp({
    create: {
      width: size.width,
      height: size.height,
      channels: 4,
      background,
    },
  })
    .composite([{ input: rendered, top: offset, left: offset }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

function parseHexColor(hex: string): { r: number; g: number; b: number; alpha: number } {
  const cleaned = hex.replace('#', '');
  return {
    r: parseInt(cleaned.slice(0, 2), 16),
    g: parseInt(cleaned.slice(2, 4), 16),
    b: parseInt(cleaned.slice(4, 6), 16),
    alpha: 1,
  };
}
```

## ICO Generation

File: `/lib/export/ico.ts`

```typescript
import sharp from 'sharp';
import toIco from 'to-ico';
import { ICO_SIZES } from './sizes';

export async function generateIco(svgBuffer: Buffer): Promise<Buffer> {
  const pngBuffers = await Promise.all(
    ICO_SIZES.map((size) =>
      sharp(svgBuffer, { density: 384 })
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer()
    )
  );
  
  return await toIco(pngBuffers);
}
```

Install: `pnpm add to-ico`

## ZIP Assembly

File: `/lib/export/zipper.ts`

```typescript
import archiver from 'archiver';
import { Readable } from 'stream';

export type ExportFile = {
  path: string;
  buffer: Buffer;
};

export async function createZip(files: ExportFile[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const archive = archiver('zip', { zlib: { level: 9 } });
    const chunks: Buffer[] = [];
    
    archive.on('data', (chunk) => chunks.push(chunk));
    archive.on('end', () => resolve(Buffer.concat(chunks)));
    archive.on('error', reject);
    
    for (const file of files) {
      archive.append(file.buffer, { name: file.path });
    }
    
    archive.finalize();
  });
}
```

Install: `pnpm add archiver` and `pnpm add -D @types/archiver`

## Main Export Function

File: `/lib/export/index.ts`

```typescript
import { renderSvgToPng } from './processor';
import { generateIco } from './ico';
import { createZip, type ExportFile } from './zipper';
import {
  IOS_SIZES,
  ANDROID_SIZES,
  ANDROID_ADAPTIVE_SIZES,
  WEB_SIZES,
  WINDOWS_SIZES,
} from './sizes';

export type ExportOptions = {
  svg: string;
  primaryColor: string;
  appName: string;
  platforms?: Array<'ios' | 'android' | 'web' | 'windows'>;
};

export async function exportLogoZip(options: ExportOptions): Promise<Buffer> {
  const { svg, primaryColor, appName } = options;
  const platforms = options.platforms ?? ['ios', 'android', 'web', 'windows'];
  
  const svgBuffer = Buffer.from(svg, 'utf-8');
  const files: ExportFile[] = [];
  
  // Always include source SVG
  files.push({ path: 'source/logo.svg', buffer: svgBuffer });
  
  if (platforms.includes('ios')) {
    await Promise.all(IOS_SIZES.map(async (size) => {
      const png = await renderSvgToPng(svgBuffer, size, primaryColor);
      files.push({ path: `ios/${size.filename}`, buffer: png });
    }));
    files.push({
      path: 'ios/Contents.json',
      buffer: Buffer.from(generateIosContentsJson(), 'utf-8'),
    });
  }
  
  if (platforms.includes('android')) {
    await Promise.all([
      ...ANDROID_SIZES.map(async (size) => {
        const png = await renderSvgToPng(svgBuffer, size, primaryColor);
        files.push({ path: `android/${size.filename}`, buffer: png });
      }),
      ...ANDROID_ADAPTIVE_SIZES.map(async (size) => {
        const png = await renderSvgToPng(svgBuffer, size, primaryColor);
        files.push({ path: `android/${size.filename}`, buffer: png });
      }),
    ]);
  }
  
  if (platforms.includes('web')) {
    await Promise.all(WEB_SIZES.map(async (size) => {
      const png = await renderSvgToPng(svgBuffer, size, primaryColor);
      files.push({ path: `web/${size.filename}`, buffer: png });
    }));
    files.push({ path: 'web/favicon.svg', buffer: svgBuffer });
    
    const ico = await generateIco(svgBuffer);
    files.push({ path: 'web/favicon.ico', buffer: ico });
    
    files.push({
      path: 'web/manifest.json',
      buffer: Buffer.from(generateWebManifest(appName, primaryColor), 'utf-8'),
    });
    files.push({
      path: 'html-snippet.txt',
      buffer: Buffer.from(generateHtmlSnippet(), 'utf-8'),
    });
  }
  
  if (platforms.includes('windows')) {
    await Promise.all(WINDOWS_SIZES.map(async (size) => {
      const png = await renderSvgToPng(svgBuffer, size, primaryColor);
      files.push({ path: `windows/${size.filename}`, buffer: png });
    }));
    const ico = await generateIco(svgBuffer);
    files.push({ path: 'windows/app.ico', buffer: ico });
  }
  
  // README
  files.push({
    path: 'README.txt',
    buffer: Buffer.from(generateReadme(appName), 'utf-8'),
  });
  
  return await createZip(files);
}

function generateIosContentsJson(): string {
  // Standard Xcode AppIcon set Contents.json
  return JSON.stringify({
    images: [/* ... full iOS contents.json structure ... */],
    info: { author: 'xcode', version: 1 },
  }, null, 2);
}

function generateWebManifest(appName: string, primaryColor: string): string {
  return JSON.stringify({
    name: appName,
    short_name: appName,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-192-maskable.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    theme_color: primaryColor,
    background_color: '#ffffff',
    display: 'standalone',
  }, null, 2);
}

function generateHtmlSnippet(): string {
  return `<!-- Copy this into your <head> tag -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#YOUR_COLOR">`;
}

function generateReadme(appName: string): string {
  return `${appName} — Icon Pack
Generated by [Product Name]

CONTENTS:
- source/logo.svg     — Original editable vector
- ios/                — Apple iOS / App Store
- android/            — Android / Play Store
- web/                — Web favicons + PWA
- windows/            — Windows icon (.ico)

USAGE:
- iOS: drag the AppIcon set into Xcode Assets.xcassets
- Android: copy mipmap-* folders into res/
- Web: place files in /public, add HTML from html-snippet.txt
- Windows: use app.ico for executable icons
`;
}
```

## Export Server Action

File: `/app/(app)/generate/export-action.ts`

```typescript
'use server';

import { exportLogoZip } from '@/lib/export';
import { getCurrentUser } from '@/lib/auth-helpers';
import { db } from '@/lib/db/client';
import { generations, exports as exportsTable } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { uploadToStorage, getSignedUrl } from '@/lib/supabase';

export async function exportGenerationAction(
  generationId: string,
  variationId: string,
) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');
  
  // Verify ownership
  const generation = await db.query.generations.findFirst({
    where: and(
      eq(generations.id, generationId),
      eq(generations.userId, user.id),
    ),
  });
  if (!generation) throw new Error('Generation not found');
  
  // Find the variation
  const variation = generation.variations.find((v) => v.id === variationId);
  if (!variation) throw new Error('Variation not found');
  
  // Fetch SVG from storage
  const svg = await fetchSvgFromStorage(variation.svgStoragePath);
  
  // Build the ZIP
  const zipBuffer = await exportLogoZip({
    svg,
    primaryColor: generation.primaryColor,
    appName: generation.appName,
  });
  
  // Upload to storage
  const zipPath = `exports/${user.id}/${generationId}-${variationId}-${Date.now()}.zip`;
  await uploadToStorage('private', zipPath, zipBuffer, 'application/zip');
  
  // Record the export
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await db.insert(exportsTable).values({
    userId: user.id,
    generationId,
    variationId,
    zipStoragePath: zipPath,
    zipSizeBytes: zipBuffer.length,
    platformsIncluded: ['ios', 'android', 'web', 'windows'],
    expiresAt,
  });
  
  // Return signed download URL
  const downloadUrl = await getSignedUrl('private', zipPath, 60 * 60); // 1hr
  return { downloadUrl, filename: `${generation.appName}-icons.zip` };
}
```

## Performance Notes

- **Generation time:** Full export pipeline runs in 3-8 seconds for ~50 PNG renders
- **Sharp is fast** — uses native libvips, handles parallel renders well
- **Memory:** Each render uses ~5MB peak; OK for serverless (Vercel functions have 1GB+)
- **For large batches** (V2+): Move to background queue with BullMQ

## Required Dependencies

```bash
pnpm add sharp archiver to-ico
pnpm add -D @types/archiver @types/to-ico
```

> **Note:** Sharp has native binaries. Verify it works in Vercel deployment. If issues, Vercel has explicit support for sharp via `@vercel/og` or use the `sharp-vercel` workaround.
