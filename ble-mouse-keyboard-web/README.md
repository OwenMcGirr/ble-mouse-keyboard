# Web controller

From this directory, run `npm ci` with Node 24. Choose a launch method.

- **Portable** — Run `npm run portable` and open `out/Controller.html` in desktop Edge or Chrome. This file bundles the controls and needs no server. If local file permissions block Bluetooth, use localhost.
- **Development** — Run `npm run dev` and visit http://localhost:3000 on the same device.
- **Hosted** — Run `npm run build` then `npm start` behind HTTPS. Chrome on Android needs a secure origin to use Web Bluetooth. Use the native app on iOS.

Select Connect via Bluetooth, then MouseAndKeyboard. The browser remembers the speed locally. Reconnect uses the previous board until the page reloads. Run `npm run lint` and `npm run build` to check changes.
