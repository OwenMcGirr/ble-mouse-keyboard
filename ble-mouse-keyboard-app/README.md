# Native controller

This Expo app uses react-native-ble-plx and needs a native build. Expo Go does not include that module.

1. Install Node 24 and the platform build tools. Keep the sibling shared directory available to Metro.
2. In this directory run `npm ci`, then `npx expo run:android` with an Android device or `npx expo run:ios --device` on macOS with an iPhone. Use a physical phone for Bluetooth testing.
3. Enable Bluetooth and tap Find my board. Grant the requested permissions. Select the matching board as soon as it appears.

For an existing development build run `npx expo start --dev-client`. Check types with `npx tsc --noEmit` and verify JS bundles with `npx expo export --platform android --platform ios`.
