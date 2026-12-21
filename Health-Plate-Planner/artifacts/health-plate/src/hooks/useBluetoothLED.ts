import { useState, useRef, useCallback } from "react";

export type LEDSignal = "G" | "Y" | "R";
export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";

const STORAGE_KEY = "ble_service_uuid";

export function useBluetoothLED() {
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [lastSignal, setLastSignal] = useState<LEDSignal | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [serviceUuid, setServiceUuidState] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY) ?? ""
  );

  const deviceRef = useRef<BluetoothDevice | null>(null);
  const charRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);

  const isSupported = typeof navigator !== "undefined" && "bluetooth" in navigator;

  const setServiceUuid = useCallback((uuid: string) => {
    const trimmed = uuid.trim();
    setServiceUuidState(trimmed);
    localStorage.setItem(STORAGE_KEY, trimmed);
  }, []);

  const connect = useCallback(async () => {
    if (!isSupported) {
      setErrorMessage("Web Bluetooth is not supported in this browser. Use Chrome on Android.");
      setStatus("error");
      return;
    }
    if (!serviceUuid) {
      setErrorMessage("Please enter your ESP32 Service UUID before connecting.");
      setStatus("error");
      return;
    }

    setStatus("connecting");
    setErrorMessage(null);

    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [serviceUuid],
      });

      deviceRef.current = device;
      setDeviceName(device.name ?? "ESP32");

      device.addEventListener("gattserverdisconnected", () => {
        setStatus("disconnected");
        setDeviceName(null);
        charRef.current = null;
      });

      const server = await device.gatt!.connect();
      const service = await server.getPrimaryService(serviceUuid);
      const characteristics = await service.getCharacteristics();

      // Find a writable characteristic
      const writableChar = characteristics.find(
        (c) => c.properties.write || c.properties.writeWithoutResponse
      ) ?? null;

      if (!writableChar) {
        setErrorMessage(
          "Connected but no writable characteristic found. Check your ESP32 sketch."
        );
        setStatus("error");
        server.disconnect();
        return;
      }

      charRef.current = writableChar;
      setStatus("connected");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Connection failed";
      if (msg.includes("User cancelled") || msg.includes("chosen by the user")) {
        setStatus("disconnected");
      } else if (msg.includes("not found")) {
        setErrorMessage("Service UUID not found on device. Make sure the UUID matches your ESP32 sketch exactly.");
        setStatus("error");
      } else {
        setErrorMessage(msg);
        setStatus("error");
      }
    }
  }, [isSupported, serviceUuid]);

  const disconnect = useCallback(() => {
    deviceRef.current?.gatt?.disconnect();
    charRef.current = null;
    deviceRef.current = null;
    setStatus("disconnected");
    setDeviceName(null);
    setLastSignal(null);
  }, []);

  const sendSignal = useCallback(async (signal: LEDSignal): Promise<boolean> => {
    if (!charRef.current || status !== "connected") return false;
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(signal);
      if (charRef.current.properties.write) {
        await charRef.current.writeValue(data);
      } else {
        await charRef.current.writeValueWithoutResponse(data);
      }
      setLastSignal(signal);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Send failed";
      setErrorMessage(msg);
      setStatus("error");
      charRef.current = null;
      return false;
    }
  }, [status]);

  return {
    isSupported,
    status,
    deviceName,
    lastSignal,
    errorMessage,
    serviceUuid,
    setServiceUuid,
    connect,
    disconnect,
    sendSignal,
  };
}
