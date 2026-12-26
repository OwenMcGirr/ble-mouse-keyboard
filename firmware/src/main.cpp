#include <Arduino.h>
#include <HID-Project.h>
#include <Adafruit_BluefruitLE_SPI.h>

Adafruit_BluefruitLE_SPI ble(8, 7, 4);
bool ready = false;
bool legacyKeyboard = false;

void setup() {
    Serial.begin(9600);
    Mouse.begin();
    Keyboard.begin();
    // Keep the module's configuration across boots.
    if (!ble.begin(false)) return;
    if (!ble.sendCommandCheckOK(F("AT+GAPDEVNAME=MouseAndKeyboard"))) return;
    if (!ble.reset()) return;
    ready = ble.setMode(BLUEFRUIT_MODE_DATA);
}

void typeText(const char *text) {
    while (*text) {
        if (*text == '\n') Keyboard.write(KEY_RETURN);
        else if (*text == '\t') Keyboard.write(KEY_TAB);
        else Keyboard.write((uint8_t)*text);
        ++text;
    }
}

bool movePointer(char *direction) {
    char *suffix = strrchr(direction, '_');
    if (!suffix) return false;
    int step = !strcmp(suffix, "_4") ? 4 : !strcmp(suffix, "_20") ? 20 :
               !strcmp(suffix, "_80") ? 80 : 0;
    if (!step) return false;
    *suffix = 0;
    const char *names[] = {"UP_LEFT","UP","UP_RIGHT","LEFT","","RIGHT","DOWN_LEFT","DOWN","DOWN_RIGHT"};
    for (int i = 0; i < 9; i++) {
        if (i != 4 && !strcmp(direction, names[i])) {
            Mouse.move((i % 3 - 1) * step, (i / 3 - 1) * step);
            return true;
        }
    }
    return false;
}

void dispatch(char *line) {
    bool framed = *line == '@';
    char *cmd = line + framed;
    if (framed && !strncmp(cmd, "T:", 2)) return typeText(cmd + 2);
    if (!strcmp(cmd, "PING")) { ble.println(F("PONG")); return; }
    if (!strcmp(cmd, "MODE_MOUSE")) { legacyKeyboard = false; return; }
    if (!strcmp(cmd, "MODE_KEYBOARD")) { legacyKeyboard = true; return; }
    if (!strcmp(cmd, "MOUSE_LEFT_CLICK")) Mouse.click();
    else if (!strcmp(cmd, "MOUSE_RIGHT_CLICK")) Mouse.click(MOUSE_RIGHT);
    else if (!strcmp(cmd, "DOUBLE")) { Mouse.click(); delay(55); Mouse.click(); }
    else if (!strcmp(cmd, "SCROLL_UP")) Mouse.move(0, 0, 1);
    else if (!strcmp(cmd, "SCROLL_DOWN")) Mouse.move(0, 0, -1);
    else if (!strncmp(cmd, "M:", 2)) movePointer(cmd + 2);
    else if (!strncmp(cmd, "MOUSE_", 6)) movePointer(cmd + 6);
    else {
        static const struct { const char *name; KeyboardKeycode key; } keys[] = {
            {"BIOS_UP",KEY_UP_ARROW}, {"BIOS_DOWN",KEY_DOWN_ARROW},
            {"BIOS_LEFT",KEY_LEFT_ARROW}, {"BIOS_RIGHT",KEY_RIGHT_ARROW},
            {"BIOS_ESC",KEY_ESC}, {"BIOS_ENTER",KEY_RETURN}, {"BIOS_DELETE",KEY_DELETE},
            {"KEYBOARD_DELETE",KEY_DELETE}, {"BIOS_F2",KEY_F2}, {"BIOS_F10",KEY_F10},
            {"BIOS_F12",KEY_F12}, {"BACK",KEY_BACKSPACE}, {"TAB",KEY_TAB},
            {"HOME",KEY_HOME}, {"END",KEY_END}, {"SPACE",KEY_SPACE}
        };
        for (auto &item : keys) {
            if (!strcmp(cmd, item.name)) { Keyboard.write(item.key); return; }
        }
        static const struct { const char *name; char key; } shortcuts[] = {
            {"KEYBOARD_SELECT_ALL",'a'}, {"KEYBOARD_COPY",'c'}, {"KEYBOARD_PASTE",'v'},
            {"ALL",'a'}, {"CUT",'x'}, {"UNDO",'z'}, {"REDO",'y'}, {"SAVE",'s'}, {"FIND",'f'}
        };
        for (auto &item : shortcuts) {
            if (!strcmp(cmd, item.name)) {
                Keyboard.press(KEY_LEFT_CTRL);
                Keyboard.press(item.key);
                Keyboard.releaseAll();
                return;
            }
        }
        // Never start the old 100-second unattended Delete loop.
        if (!framed && legacyKeyboard && strcmp(cmd, "BIOS_LOOP")) typeText(cmd);
    }
}

// Bound memory and discard an entire malformed frame, including its tail.
char line[64];
uint8_t used = 0;
bool discard = false;
unsigned long lastByte;

void finishLine() {
    line[used] = 0;
    if (used && !discard) dispatch(line);
    used = 0;
    discard = false;
}

void loop() {
    if (Serial.available() && Serial.read() == '?')
        Serial.println(ready ? F("MouseAndKeyboard ready") : F("Bluefruit setup failed"));
    if (!ready) return;
    if (ble.available()) {
        int c = ble.read();
        lastByte = millis();
        if (c == '\n') finishLine();
        else if (c != '\r') {
            if (used == sizeof(line)-1 || c < 32 || c > 126) discard = true;
            else if (!discard) line[used++] = c;
        }
    } else if (used || discard) {
        // Old clients omit LF. Never interpret an incomplete new frame as input.
        if (millis() - lastByte > 150 && line[0] != '@' && !discard) finishLine();
        else if (millis() - lastByte > 1500) { used = 0; discard = false; }
    }
}
