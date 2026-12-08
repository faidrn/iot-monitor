import { useState } from 'react';
import { ConnectionBadge } from './components/ConnectionBadge';
import { DeviceDetails } from './components/DeviceDetails';
import { DeviceList } from './components/DeviceList';
import { useDevices } from './useDevices';
import './style.css';

export default function App() {
  const { devices, connection, loading, restError } = useDevices();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = devices.find((item) => item.id === selectedId) ?? null;

  return (
    <main className="shell">
      <header>
        <div><small>CONTROL CENTER</small><h1>Dispositivos IoT</h1></div>
        <ConnectionBadge status={connection} />
      </header>
      {restError && <p className="notice" role="alert">
        Error cargando REST: {restError}. Esperando datos del canal…
      </p>}
      <div className="grid">
        <section className="panel">
          <h2>Dispositivos <span>{devices.length}</span></h2>
          {loading && devices.length === 0 && <p>Cargando dispositivos…</p>}
          {!loading && devices.length === 0 && <p>Aún no hay datos.</p>}
          {devices.length > 0 && <DeviceList
            devices={devices} selectedId={selectedId} onSelect={setSelectedId}
          />}
        </section>
        <section className="panel">
          <h2>Detalle y telemetría</h2>
          <DeviceDetails device={selected} />
        </section>
      </div>
      <footer>Demo local · lecturas simuladas cada 3 segundos</footer>
    </main>
  );
}