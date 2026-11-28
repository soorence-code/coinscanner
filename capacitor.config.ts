import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tokenradar.watchlist',
  appName: 'TokenRadar',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
    backgroundColor: '#0a0e17',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
