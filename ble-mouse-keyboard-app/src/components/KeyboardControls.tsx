import React, { useState } from 'react';
import { View, Text, TextInput } from 'react-native';
import { Controller, keyRows } from '../../../shared/controller';
import { Button, styles as s } from './Button';

export function KeyboardControls({
  controller,
  draft,
  change,
}: {
  controller: Controller;
  draft: string;
  change: (text: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function run(command?: string) {
    setBusy(true);
    setStatus('');
    try {
      if (command) await controller.send(command);
      else {
        await controller.type(draft);
        change('');
        setStatus('Text sent');
      }
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Send failed');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <TextInput
        value={draft}
        onChangeText={change}
        maxLength={500}
        editable={!busy}
        multiline
        accessibilityLabel="Type on the computer"
        placeholder="Enter text here…"
        placeholderTextColor="#a1b5cb"
        autoCapitalize="none"
        autoCorrect={false}
        style={{
          minHeight: 100,
          backgroundColor: '#142135',
          borderRadius: 14,
          fontSize: 18,
          color: 'white',
          padding: 14,
          textAlignVertical: 'top',
        }}
      />
      <Button
        label="Send text"
        disabled={busy || !draft}
        active
        onPress={() => run()}
      />
      <Text accessibilityLiveRegion="polite" style={s.hint}>
        {status || 'Each line break sends Enter. US keyboard layout.'}
      </Text>
      {keyRows.map((row) => (
        <View style={s.row} key={row[0][0]}>
          {row.map(([label, command]) => (
            <Button
              key={command}
              label={label}
              disabled={busy}
              onPress={() => run(command)}
            />
          ))}
        </View>
      ))}
    </>
  );
}
