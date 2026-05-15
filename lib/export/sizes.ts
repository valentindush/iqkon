export type PlatformSize = {
  filename: string;
  width: number;
  height: number;
  background?: 'transparent' | 'primary' | 'white';
  padding?: number; // fraction 0–1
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
  { filename: 'AppIcon-1024.png', width: 1024, height: 1024, background: 'white' },
];

export const ANDROID_SIZES: PlatformSize[] = [
  { filename: 'mipmap-mdpi/ic_launcher.png', width: 48, height: 48 },
  { filename: 'mipmap-hdpi/ic_launcher.png', width: 72, height: 72 },
  { filename: 'mipmap-xhdpi/ic_launcher.png', width: 96, height: 96 },
  { filename: 'mipmap-xxhdpi/ic_launcher.png', width: 144, height: 144 },
  { filename: 'mipmap-xxxhdpi/ic_launcher.png', width: 192, height: 192 },
  { filename: 'play-store-512.png', width: 512, height: 512 },
  // Adaptive icon foreground (safe zone is center 66dp of 108dp total)
  { filename: 'adaptive-icon/foreground.png', width: 432, height: 432, padding: 0.17 },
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
  { filename: 'og-image.png', width: 1200, height: 630, background: 'white', padding: 0.3 },
];

export const WINDOWS_SIZES: PlatformSize[] = [
  { filename: 'icon-16.png', width: 16, height: 16 },
  { filename: 'icon-32.png', width: 32, height: 32 },
  { filename: 'icon-48.png', width: 48, height: 48 },
  { filename: 'icon-256.png', width: 256, height: 256 },
];

export const ICO_SIZES = [16, 32, 48, 64, 128, 256];
