import { Capacitor, SystemBars } from '@capacitor/core';
import { App } from '@capacitor/app';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { StatusBar } from '@capacitor/status-bar';

export async function configureNativeShell(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  await SystemBars.hide().catch(() => undefined);
  await StatusBar.setOverlaysWebView({ overlay: true }).catch(() => undefined);
  await StatusBar.hide().catch(() => undefined);
  await ScreenOrientation.lock({ orientation: 'portrait' }).catch(() => undefined);

  await App.addListener('backButton', () => {
    void App.exitApp();
  });
}

export function keepScreenAwake(): void {
  const request = (): void => {
    const lock = navigator.wakeLock;
    if (!lock) {
      return;
    }
    void lock.request('screen').catch(() => undefined);
  };

  request();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      request();
    }
  });
}
