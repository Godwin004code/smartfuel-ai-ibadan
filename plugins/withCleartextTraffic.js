const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Expo config plugin to allow cleartext (HTTP) traffic on Android 9+ (API 28+).
 * Required so the standalone APK can connect to a local/LAN FastAPI backend (http://...).
 */
module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, (modConfig) => {
    const app = modConfig.modResults.manifest.application?.[0];
    if (app) {
      app.$['android:usesCleartextTraffic'] = 'true';
    }
    return modConfig;
  });
};
