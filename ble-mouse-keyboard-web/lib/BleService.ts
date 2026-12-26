import { Controller, name, uart, tx } from '../../shared/controller';

export async function connect(lost: () => void, previous?: BluetoothDevice) {
  const device =
    previous ??
    (await navigator.bluetooth.requestDevice({
      filters: [{ name }],
      optionalServices: [uart],
    }));
  const gatt = device.gatt;
  if (!gatt) throw new Error('Bluetooth services unavailable.');
  try {
    await gatt.connect();
    const service = await gatt.getPrimaryService(uart);
    const channel = await service.getCharacteristic(tx);
    const controller = new Controller((frame) =>
      channel.writeValueWithResponse(new TextEncoder().encode(frame)),
    );
    function cleanup() {
      controller.close();
      device.removeEventListener('gattserverdisconnected', dropped);
    }
    function dropped() {
      cleanup();
      lost();
    }
    device.addEventListener('gattserverdisconnected', dropped);
    return {
      device,
      controller,
      disconnect() {
        cleanup();
        gatt.disconnect();
      },
    };
  } catch (error) {
    gatt.disconnect();
    throw error;
  }
}
