import { fromByteArray } from 'base64-js';
import { BleManager, Device, State } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid as P } from 'react-native';
import { Controller, name, uart, tx } from '../../../shared/controller';

const manager = new BleManager();

let finishScan: (() => void) | undefined;
let scanComplete: Promise<void> | undefined;
export async function scan(found: (device: Device) => void) {
  if (Platform.OS === 'android') {
    const permissions =
      Platform.Version >= 31
        ? [P.PERMISSIONS.BLUETOOTH_SCAN, P.PERMISSIONS.BLUETOOTH_CONNECT]
        : [P.PERMISSIONS.ACCESS_FINE_LOCATION];
    const grants = await P.requestMultiple(permissions);
    if (permissions.some((p) => grants[p] !== P.RESULTS.GRANTED))
      throw new Error('Allow Bluetooth scanning in Settings, then try again.');
  }
  if ((await manager.state()) !== State.PoweredOn)
    throw new Error('Enable Bluetooth and allow access, then try again.');
  scanComplete = new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 8000);
    finishScan = () => {
      clearTimeout(timer);
      resolve();
    };
    function fail(error: unknown) {
      clearTimeout(timer);
      reject(error);
    }
    manager
      .startDeviceScan(null, null, (error, device) => {
        if (error) return fail(error);
        if (device && (device.name === name || device.localName === name))
          found(device);
      })
      .catch(fail);
  }).finally(() => manager.stopDeviceScan());
  try {
    await scanComplete;
  } finally {
    finishScan = undefined;
    scanComplete = undefined;
  }
}

export async function connect(device: Device, lost: () => void) {
  finishScan?.();
  await scanComplete;
  await device.connect({ timeout: 10000 });
  try {
    await device.discoverAllServicesAndCharacteristics();
    const channel = (await device.characteristicsForService(uart)).find(
      (c) => c.uuid === tx,
    );
    if (!channel) throw new Error('MouseAndKeyboard service unavailable.');
    const controller = new Controller(async (frame) => {
      await channel.writeWithResponse(
        fromByteArray(Uint8Array.from(frame, (ch) => ch.charCodeAt(0))),
      );
    });
    const sub = device.onDisconnected(() => {
      controller.close();
      sub.remove();
      lost();
    });
    return {
      controller,
      async disconnect() {
        controller.close();
        sub.remove();
        await device.cancelConnection();
      },
    };
  } catch (error) {
    await device.cancelConnection().catch(() => {});
    throw error;
  }
}
