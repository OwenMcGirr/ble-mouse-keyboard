import React, { useState, useRef, useEffect } from 'react';
import { AppState, Text, View } from 'react-native';
import {
  Controller,
  directions,
  repeat,
  Speed,
  speeds,
} from '../../../shared/controller';
import { Button, styles as s } from './Button';

export function MouseControls({ controller }: { controller: Controller }) {
  const [speed, setSpeed] = useState<Speed>('Normal');
  const [error, setError] = useState('');
  const cancel = useRef(() => {});
  useEffect(() => {
    const sub = AppState.addEventListener('change', () => cancel.current());
    return () => {
      cancel.current();
      sub.remove();
    };
  }, []);
  async function send(command: string) {
    setError('');
    try {
      await controller.send(command);
    } catch (e) {
      setError('Could not send. Check the connection.');
      throw e;
    }
  }
  function key(
    label: string,
    command: string,
    hold = false,
    direction?: string,
  ) {
    const once = () => {
      void send(command).catch(() => {});
    };
    return (
      <Button
        key={label}
        label={label}
        active={label === 'Click'}
        arrow={!!direction}
        accessibilityLabel={
          direction
            ? 'Move ' + direction.toLowerCase().replace('_', ' ')
            : label
        }
        onPress={once}
        onLongPress={
          hold
            ? () => {
                cancel.current();
                cancel.current = repeat(() => send(command));
              }
            : undefined
        }
        delayLongPress={400}
        onPressOut={() => cancel.current()}
      />
    );
  }
  return (
    <>
      <View style={s.row}>
        {(Object.keys(speeds) as Speed[]).map((v) => (
          <Button
            key={v}
            label={v}
            active={speed === v}
            onPress={() => setSpeed(v)}
          />
        ))}
      </View>
      <Text style={s.hint}>
        {error || 'Tap to move once. Hold to keep moving or scrolling.'}
      </Text>
      {[0, 3, 6].map((i) => (
        <View key={i} style={s.row}>
          {directions
            .slice(i, i + 3)
            .map(([label, dir]) =>
              dir
                ? key(label, 'M:' + dir + '_' + speeds[speed], true, dir)
                : key(label, 'MOUSE_LEFT_CLICK'),
            )}
        </View>
      ))}
      <View style={s.row}>
        {key('Double click', 'DOUBLE')}
        {key('Right click', 'MOUSE_RIGHT_CLICK')}
      </View>
      <View style={s.row}>
        {key('Scroll up', 'SCROLL_UP', true)}
        {key('Scroll down', 'SCROLL_DOWN', true)}
      </View>
    </>
  );
}
