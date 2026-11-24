// Capacitor configuration for wrapping NailCraft Studio into native iOS & Android apps
const config = {
  appId: 'com.nailcraft.studio',
  appName: 'NailCraft Studio',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'always',
    preferredContentMode: 'mobile',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#FAF8F7',
  },
};

export default config;
