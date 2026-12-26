export const name = 'MouseAndKeyboard';
export const uart = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
export const tx = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
export const speeds = { Fine: 4, Normal: 20, Fast: 80 };
export type Speed = keyof typeof speeds;
export const directions = [
  ['↖', 'UP_LEFT'],
  ['↑', 'UP'],
  ['↗', 'UP_RIGHT'],
  ['←', 'LEFT'],
  ['Click', ''],
  ['→', 'RIGHT'],
  ['↙', 'DOWN_LEFT'],
  ['↓', 'DOWN'],
  ['↘', 'DOWN_RIGHT'],
];
export const keyRows = [
  [
    ['Space', 'SPACE'],
    ['Backspace', 'BACK'],
    ['Enter', 'BIOS_ENTER'],
  ],
  [
    ['Tab', 'TAB'],
    ['Esc', 'BIOS_ESC'],
    ['Delete', 'KEYBOARD_DELETE'],
  ],
  [
    ['Left', 'BIOS_LEFT'],
    ['Up', 'BIOS_UP'],
    ['Down', 'BIOS_DOWN'],
    ['Right', 'BIOS_RIGHT'],
  ],
  [
    ['Select all', 'ALL'],
    ['Copy', 'KEYBOARD_COPY'],
    ['Paste', 'KEYBOARD_PASTE'],
  ],
  [
    ['Cut', 'CUT'],
    ['Undo', 'UNDO'],
    ['Redo', 'REDO'],
  ],
  [
    ['Find', 'FIND'],
    ['Save', 'SAVE'],
    ['Home', 'HOME'],
    ['End', 'END'],
  ],
  [
    ['F2', 'BIOS_F2'],
    ['F10', 'BIOS_F10'],
    ['F12', 'BIOS_F12'],
  ],
];

export function textCommands(input: string) {
  const text = input.replace(/\r\n?/g, '\n');
  if (/[^\x20-\x7e\n\t]/.test(text))
    throw new Error(
      'Use English letters, numbers and standard US keyboard symbols.',
    );
  return (text.match(/[ -~]{1,16}|\n|\t/g) || []).map((part) =>
    part === '\n' ? 'BIOS_ENTER' : part === '\t' ? 'TAB' : 'T:' + part,
  );
}

export class Controller {
  private queue = Promise.resolve();
  private active = true;
  constructor(private write: (frame: string) => Promise<void>) {}

  close() {
    this.active = false;
  }

  send(command: string) {
    return this.enqueue([command]);
  }

  async type(text: string) {
    await this.enqueue(textCommands(text));
  }

  private enqueue(commands: string[]) {
    const job = this.queue.then(async () => {
      for (const command of commands) {
        if (!this.active)
          throw new Error('Connection lost. Reconnect to continue.');
        if (!/^[ -~]{1,18}$/.test(command)) throw new Error('Invalid command');
        await this.write('@' + command + '\n');
        // GATT acknowledges the radio before the AVR finishes typing.
        if (command.startsWith('T:'))
          await new Promise((resolve) => setTimeout(resolve, 55));
      }
    });
    this.queue = job.catch(() => {});
    return job;
  }
}

// Only schedule the next movement after the previous write has settled.
export function repeat(action: () => Promise<void>) {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  async function step(delay: number) {
    try {
      await action();
    } catch {
      return;
    }
    if (!stopped) timer = setTimeout(() => step(90), delay);
  }
  void step(420);
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
