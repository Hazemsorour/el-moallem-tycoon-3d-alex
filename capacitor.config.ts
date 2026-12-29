import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.elmoallem.tycoon3d.alex',
  appName: 'المعلّم تايكون 3D — إسكندرية',
  webDir: 'dist',
  android: {
    backgroundColor: '#0b1220',
    allowMixedContent: true,
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0b1220',
      overlaysWebView: false,
    },
  },
};

export default config;
