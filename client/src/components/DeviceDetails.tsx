import { useEffect, useState } from 'react';
import { getDevice } from '../api';
import type { Device } from '../types';

export function DeviceDetails({ device }: { device: Device | null }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!device) {
      setLoaded(false);
      return;
    }
    const controller = new AbortController();
    setLoaded(false);
    setError(null);
    getDevice(device.id, controller.signal)
      .then(() => setLoaded(true))
      .catch((reason: unknown) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setError(reason instanceof Error ? reason.message : 'Error de detalle');
      });
    return () => controller.abort();
  }, [device?.id]);

  if (!device) return <p>Selecciona un dispositivo para ver sus lecturas.</p>;

  return (
    <div>
      {!loaded && !error && <p>Cargando detalle…</p>}
      {error && <p role="alert">No se pudo cargar detalle: {error}</p>}
      <h3>{device.name}</h3>
      <p>{device.type} · {device.location}</p>
      <p>Estado: <strong>{device.status === 'online' ? 'En línea' : 'Desconectado'}</strong></p>
      <div className="metrics">
        <article><span>Temperatura</span><strong>{device.temperature.toFixed(1)} °C</strong></article>
        <article><span>Humedad</span><strong>{device.humidity} %</strong></article>
      </div>
      <p>Último dato recibido: <strong>{new Date(device.lastSeen).toLocaleTimeString()}</strong></p>
    </div>
  );
}