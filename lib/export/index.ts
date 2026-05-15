import { renderSvgToPng } from './processor';
import { generateIco } from './ico';
import { createZip, type ExportFile } from './zipper';
import { IOS_SIZES, ANDROID_SIZES, WEB_SIZES, WINDOWS_SIZES } from './sizes';

export type Platform = 'ios' | 'android' | 'web' | 'windows';

export interface ExportOptions {
  svg: string;
  primaryColor: string;
  appName: string;
  platforms?: Platform[];
}

export async function exportLogoZip(options: ExportOptions): Promise<Buffer> {
  const { svg, primaryColor, appName } = options;
  const platforms = options.platforms ?? ['ios', 'android', 'web', 'windows'];
  const svgBuf = Buffer.from(svg, 'utf-8');
  const files: ExportFile[] = [];

  // Source SVG always included
  files.push({ path: 'source/logo.svg', buffer: svgBuf });

  const renders: Promise<void>[] = [];

  if (platforms.includes('ios')) {
    for (const size of IOS_SIZES) {
      renders.push(
        renderSvgToPng(svgBuf, size, primaryColor).then((buf) => void files.push({ path: `ios/${size.filename}`, buffer: buf }))
      );
    }
    files.push({
      path: 'ios/Contents.json',
      buffer: Buffer.from(generateIosContentsJson(), 'utf-8'),
    });
  }

  if (platforms.includes('android')) {
    for (const size of ANDROID_SIZES) {
      renders.push(
        renderSvgToPng(svgBuf, size, primaryColor).then((buf) => void files.push({ path: `android/${size.filename}`, buffer: buf }))
      );
    }
  }

  if (platforms.includes('web')) {
    for (const size of WEB_SIZES) {
      renders.push(
        renderSvgToPng(svgBuf, size, primaryColor).then((buf) => void files.push({ path: `web/${size.filename}`, buffer: buf }))
      );
    }
    files.push({ path: 'web/favicon.svg', buffer: svgBuf });
    renders.push(
      generateIco(svgBuf).then((buf) => void files.push({ path: 'web/favicon.ico', buffer: buf }))
    );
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
    for (const size of WINDOWS_SIZES) {
      renders.push(
        renderSvgToPng(svgBuf, size, primaryColor).then((buf) => void files.push({ path: `windows/${size.filename}`, buffer: buf }))
      );
    }
    renders.push(
      generateIco(svgBuf).then((buf) => void files.push({ path: 'windows/app.ico', buffer: buf }))
    );
  }

  await Promise.all(renders);

  files.push({
    path: 'README.txt',
    buffer: Buffer.from(generateReadme(appName), 'utf-8'),
  });

  return createZip(files);
}

function generateIosContentsJson(): string {
  return JSON.stringify(
    {
      images: [
        { idiom: 'iphone', scale: '2x', size: '20x20' },
        { idiom: 'iphone', scale: '3x', size: '20x20' },
        { idiom: 'iphone', scale: '2x', size: '29x29' },
        { idiom: 'iphone', scale: '3x', size: '29x29' },
        { idiom: 'iphone', scale: '2x', size: '40x40' },
        { idiom: 'iphone', scale: '3x', size: '40x40' },
        { idiom: 'iphone', scale: '2x', size: '60x60' },
        { idiom: 'iphone', scale: '3x', size: '60x60' },
        { idiom: 'ipad', scale: '1x', size: '20x20' },
        { idiom: 'ipad', scale: '2x', size: '20x20' },
        { idiom: 'ipad', scale: '1x', size: '29x29' },
        { idiom: 'ipad', scale: '2x', size: '29x29' },
        { idiom: 'ipad', scale: '1x', size: '40x40' },
        { idiom: 'ipad', scale: '2x', size: '40x40' },
        { idiom: 'ipad', scale: '1x', size: '76x76' },
        { idiom: 'ipad', scale: '2x', size: '76x76' },
        { idiom: 'ipad', scale: '2x', size: '83.5x83.5' },
        { idiom: 'ios-marketing', scale: '1x', size: '1024x1024' },
      ],
      info: { author: 'xcode', version: 1 },
    },
    null,
    2
  );
}

function generateWebManifest(appName: string, primaryColor: string): string {
  return JSON.stringify(
    {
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
    },
    null,
    2
  );
}

function generateHtmlSnippet(): string {
  return `<!-- Paste into your <head> -->
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">`;
}

function generateReadme(appName: string): string {
  return `${appName} — Icon Pack
Generated by iqkon (https://iqkon.com)

CONTENTS
  source/logo.svg          Original editable vector
  ios/                     Apple iOS + App Store (AppIcon set)
  android/                 Android mipmap + Play Store + adaptive icons
  web/                     Favicons, PWA icons, Apple Touch, OG image
  windows/                 Windows icon sizes + .ico

USAGE
  iOS      Drag the ios/ folder into Xcode Assets.xcassets
  Android  Copy mipmap-* folders into your res/ directory
  Web      Place web/ files in /public, add html-snippet.txt to <head>
  Windows  Use windows/app.ico for executable icons
`;
}
