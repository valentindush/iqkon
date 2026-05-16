import { IosPreview } from './ios-preview';
import { AndroidPreview } from './android-preview';
import { BrowserTabPreview } from './browser-tab-preview';
import { DockPreview } from './dock-preview';
import { AppStorePreview } from './app-store-preview';
import { NotificationPreview } from './notification-preview';

interface DevicePreviewProps {
  svgUrl: string;
  appName: string;
}

export function DevicePreview({ svgUrl, appName }: DevicePreviewProps) {
  const props = { svgUrl, appName };
  return (
    <div className="space-y-4 pt-4 border-t border-zinc-100">
      <p className="text-xs font-medium text-zinc-400 uppercase tracking-widest">Preview in context</p>
      <div className="flex gap-10 overflow-x-auto pb-4 items-start" style={{ scrollbarWidth: 'none' }}>
        <IosPreview {...props} />
        <AndroidPreview {...props} />
        <AppStorePreview {...props} />
        <NotificationPreview {...props} />
        <BrowserTabPreview {...props} />
        <DockPreview {...props} />
      </div>
    </div>
  );
}
