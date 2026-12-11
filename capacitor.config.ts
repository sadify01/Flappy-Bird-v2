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
    StatusBar: {
      overlaysWebView: true,
      backgroundColor: '#54c0c9',
    },
  },
};

export default config;
