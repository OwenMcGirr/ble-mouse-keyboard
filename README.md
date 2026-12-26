# BLE Mouse & Keyboard

Control a computer from a phone, tablet or second computer. The Adafruit Feather 32u4 Bluefruit LE plugs into the target computer as a USB mouse and keyboard. The controller sends commands over Bluetooth LE. This project was designed for people who find a conventional mouse or keyboard difficult to use.

## Start here

1. [Flash the Feather](firmware/README.md) once with the current firmware. Leave it plugged into the computer you want to control.
2. On the controlling device, use the [web controller](ble-mouse-keyboard-web/README.md) or [native app](ble-mouse-keyboard-app/README.md). Only one controller can connect at a time.
3. Choose **Connect via Bluetooth** or **Find my board**, then select **MouseAndKeyboard**. If the board is missing, close the previous controller, check Bluetooth permissions and try again.

## Use the controls

- **Mouse** — Tap an arrow for a single step or hold to repeat. Try Fast to cross a screen, Normal for general use and Fine to land on a small target. Pointer acceleration affects the distance. The middle button clicks once. Double click, Right click and both scroll directions have separate buttons.
- **Keyboard** — Focus the destination on the target computer first. Type up to 500 characters and choose Send text. Spaces are preserved. Each line break presses Enter, which can submit a form or run a command. Shortcuts use Ctrl. Symbols assume a US keyboard layout. Unsupported characters are rejected before transmission.
- **Reconnect** — If the link drops, tap Reconnect in the browser or select the board again in the app. Check the target before resending text as part of it may have arrived.

The board accepts input from a connected BLE UART client without an application password. Use it in a trusted environment. Unplug it when unattended or to stop input immediately.

## Development

Keep the three projects and shared directory together. Both clients import the same controls, packet encoder and write queue from [shared/controller.ts](shared/controller.ts). Run the tests from the repository root with Node 24.

```sh
node --experimental-transform-types --test shared/controller.test.mjs
```
