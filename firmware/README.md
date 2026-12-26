# Feather 32u4 Bluefruit LE

Use a USB data cable and PlatformIO. From this directory run `pio run` to build, then `pio run -t upload` to replace the current sketch. Specify `--upload-port COM4` or the appropriate port if multiple boards are attached. The port can change after upload.

The onboard nRF51 uses SPI with CS 8, IRQ 7 and reset 4. The board advertises as MouseAndKeyboard. For diagnostics, open USB serial at 9600 baud and send a question mark. The reply reports whether the Bluefruit setup succeeded. Typed text is never echoed to serial.

## UART protocol

Write ASCII frames to Nordic UART characteristic 6e400002-b5a3-f393-e0a9-e50e24dcca9e. Each starts with @ and ends with LF. Keep each write within 20 bytes, including both delimiters. Examples below omit the final LF.

- `@PING` replies PONG on the notification characteristic 6e400003-b5a3-f393-e0a9-e50e24dcca9e without producing USB input.
- `@M:UP_RIGHT_4` moves diagonally. Use any of the eight directions and step 4, 20 or 80.
- `@MOUSE_LEFT_CLICK`, `@MOUSE_RIGHT_CLICK`, `@DOUBLE`, `@SCROLL_UP`, `@SCROLL_DOWN` control buttons and the wheel.
- `@T:Hello world` types literal text. Send up to 16 printable ASCII characters per frame. Use `@BIOS_ENTER` and `@TAB` separately. See [the key list](../shared/controller.ts) for shortcuts and navigation.

The current clients do not need mode changes. Legacy unframed commands have a best-effort 150 ms idle fallback. Old clients can merge writes or lose whitespace, so update both sides together. The former BIOS_LOOP Delete sequence is disabled. Use individual Delete presses instead.
