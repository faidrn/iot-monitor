import { useCallback, useEffect, useState } from "react";
import { getDevices } from "./api";
import type { ConnectionStatus, Device, ServerMessage } from "./types";


const WS_URL = import.meta.env.VITE_WS_URL ?? 'ws://localhost:3001/ws';

function isMessage(value: unknown): value is ServerMessage {
    if (!value || typeof value !== 'object' || !('type' in value)) return false;
    const type = (value as { type: unknown }).type;
    return type === 'snapshot' || type === 'device.updated';
}

function upsert(current: Device[], incoming: Device): Device[] {
  if (!current.some((item) => item.id === incoming.id)) return [...current, incoming];
  return current.map((item) => item.id === incoming.id ? incoming : item);
}

export function useDevices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [connection, setConnection] = useState<ConnectionStatus>('connecting');
  const [loading, setLoading] = useState(true);
  const [restError, setRestError] = useState<string | null>(null);

  const applyMessage = useCallback((message: ServerMessage) => {
    if (message.type === 'snapshot') setDevices(message.devices);
    else setDevices((current) => upsert(current, message.device));
  }, []);

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | null = null;
    let retryTimer: number | undefined;
    let delay = 1000;
    const controller = new AbortController();

    function connect() {
      if (disposed) return;
      setConnection('connecting');
      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        if (disposed) return;
        delay = 1000;
        setConnection('online');
      };

      socket.onmessage = (event) => {
        try {
          const value: unknown = JSON.parse(String(event.data));
          if (isMessage(value)) applyMessage(value);
        } catch {
          console.warn('Mensaje WebSocket no válido');
        }
      };

      socket.onerror = () => socket?.close();

      socket.onclose = () => {
        if (disposed) return;
        setConnection('disconnected');
        const jitter = Math.random() * 300;
        retryTimer = window.setTimeout(connect, delay + jitter);
        delay = Math.min(delay * 2, 8000);
      };
    }

    async function start() {
      try {
        const initial = await getDevices(controller.signal);
        if (!disposed) {
          setDevices(initial);
          setRestError(null);
        }
      } catch (error) {
        if (!disposed && !(error instanceof DOMException && error.name === 'AbortError')) {
          setRestError(error instanceof Error ? error.message : 'Error REST');
        }
      } finally {
        if (!disposed) {
          setLoading(false);
          // Aunque REST falle, el snapshot WebSocket puede recuperar los datos.
          connect();
        }
      }
    }

    void start();

    return () => {
      disposed = true;
      controller.abort();
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
      if (socket) {
        // Quitar handlers antes de cerrar evita reconectar durante el desmontaje.
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
      }
    };
  }, [applyMessage]);

  return { devices, connection, loading, restError };
}