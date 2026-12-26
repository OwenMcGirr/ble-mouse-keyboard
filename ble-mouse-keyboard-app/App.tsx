import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import { Device } from 'react-native-ble-plx';
import { connect, scan } from './src/services/BleService';
import { MouseControls } from './src/components/MouseControls';
import { KeyboardControls } from './src/components/KeyboardControls';
import { Button, styles as s } from './src/components/Button';

export default function App() {
  const [session, setSession] = useState<Awaited<ReturnType<typeof connect>>>();
  const [devices, setDevices] = useState<Device[]>([]);
  const [scanning, setScanning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [keyboard, setKeyboard] = useState(false);
  const [draft, setDraft] = useState('');
  const version = useRef(0);

  useEffect(
    () => () => {
      void session?.disconnect().catch(() => {});
    },
    [session],
  );

  async function search() {
    const id = ++version.current;
    setDevices([]);
    setScanning(true);
    setStatus('Searching…');
    let found = false;
    try {
      await scan((device) => {
        if (id !== version.current) return;
        found = true;
        setStatus('Select your board');
        setDevices((list) =>
          list.some((d) => d.id === device.id) ? list : [...list, device],
        );
      });
      if (!found && id === version.current)
        setStatus(
          'No board found. Check USB power and close other controllers.',
        );
    } catch (e) {
      if (id === version.current)
        setStatus(e instanceof Error ? e.message : 'Scan failed');
    } finally {
      if (id === version.current) setScanning(false);
    }
  }

  async function pair(device: Device) {
    ++version.current;
    setBusy(true);
    setScanning(false);
    setStatus('Connecting…');
    try {
      setSession(
        await connect(device, () => {
          setSession(undefined);
          setStatus('Connection lost. Tap your board to reconnect.');
        }),
      );
      setStatus('');
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Connection failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: '#0b111c',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
      }}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: '100%',
          maxWidth: 600,
          alignSelf: 'center',
          padding: 14,
          gap: 12,
          paddingBottom: 50,
        }}
      >
        <Text accessibilityRole="header" style={s.title}>
          Mouse &amp; Keyboard
        </Text>
        {!!status && (
          <Text accessibilityLiveRegion="polite" style={s.hint}>
            {status}
          </Text>
        )}
        {!session ? (
          <>
            <Text style={s.hint}>
              Plug the Feather into your computer. Turn on Bluetooth here, then
              select MouseAndKeyboard.
            </Text>
            {devices.map((device) => (
              <Button
                key={device.id}
                active
                disabled={busy}
                label={'Connect · ' + device.id.slice(-5)}
                onPress={() => pair(device)}
              />
            ))}
            <Button
              label={scanning ? 'Searching…' : 'Find my board'}
              disabled={busy || scanning}
              active={!devices.length}
              onPress={search}
            />
          </>
        ) : (
          <>
            <Text style={s.hint}>● Connected · MouseAndKeyboard</Text>
            <View style={s.row}>
              <Button
                label="Mouse"
                active={!keyboard}
                onPress={() => setKeyboard(false)}
              />
              <Button
                label="Keyboard"
                active={keyboard}
                onPress={() => setKeyboard(true)}
              />
            </View>
            {keyboard ? (
              <KeyboardControls
                controller={session.controller}
                draft={draft}
                change={setDraft}
              />
            ) : (
              <MouseControls controller={session.controller} />
            )}
            <Button label="Disconnect" onPress={() => setSession(undefined)} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
