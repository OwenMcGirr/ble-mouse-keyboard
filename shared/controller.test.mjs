import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Controller,
  directions,
  keyRows,
  speeds,
  repeat,
} from './controller.ts';

test('preserves whitespace and keeps command-looking text literal', async () => {
  const frames = [];
  const c = new Controller(async (frame) => {
    frames.push(frame);
  });
  await c.type('  BIOS_DELETE \r\n\t ');
  assert.deepEqual(frames, [
    '@T:  BIOS_DELETE \n',
    '@BIOS_ENTER\n',
    '@TAB\n',
    '@T: \n',
  ]);
  await assert.rejects(c.type('valid prefix 🐕'));
  assert.equal(frames.length, 4);
});

test('all controls and long text fit in Nordic UART writes', async () => {
  const frames = [];
  const c = new Controller(async (frame) => {
    frames.push(frame);
  });
  for (const [, dir] of directions)
    if (dir)
      for (const step of Object.values(speeds))
        await c.send('M:' + dir + '_' + step);
  for (const [, key] of keyRows.flat()) await c.send(key);
  for (const cmd of [
    'MOUSE_LEFT_CLICK',
    'MOUSE_RIGHT_CLICK',
    'DOUBLE',
    'SCROLL_UP',
    'SCROLL_DOWN',
  ])
    await c.send(cmd);
  await c.type('x'.repeat(33));
  assert.deepEqual(
    frames.slice(-3).map((s) => s.length),
    [20, 20, 5],
  );
  for (const frame of frames) assert.match(frame, /^@[ -~]{1,18}\n$/);
});

test('orders writes, recovers from failures and cancels queued commands on close', async () => {
  const seen = [];
  const c = new Controller(async (frame) => {
    seen.push(frame);
    if (frame === '@BAD\n') throw Error('failed');
    if (frame === '@END\n') c.close();
  });
  const result = await Promise.allSettled(
    ['BAD', 'HOME', 'END', 'TAB'].map((k) => c.send(k)),
  );
  assert.deepEqual(
    result.map((r) => r.status),
    ['rejected', 'fulfilled', 'fulfilled', 'rejected'],
  );
  assert.deepEqual(seen, ['@BAD\n', '@HOME\n', '@END\n']);
});

test('release during an outstanding movement prevents repeat', async () => {
  let count = 0;
  const cancel = repeat(async () => {
    count++;
  });
  cancel();
  await new Promise((resolve) => setTimeout(resolve, 500));
  assert.equal(count, 1);
});
