import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.flappybird.game',
  appName: 'Flappy Bird',
  webDir: 'dist',
  android: {
    backgroundColor: '#54c0c9',
    allowMixedContent: false,
  },
  plugins: {
    SystemBars: {
      // Padding the WebView for the navigation bar leaves a sky-colored strip under the ground.
      insetsHandling: 'disable',
      hidden: true,
    },
    StatusBar: {
      overlaysWebView: true,
      backgroundColor: '#54c0c9',
    },
  },
};

export default config;
