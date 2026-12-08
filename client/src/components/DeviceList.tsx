import type { Device } from '../types';

interface Props {
  devices: Device[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function DeviceList({ devices, selectedId, onSelect }: Props) {
  return (
    <ul className="device-list">
      {devices.map((device) => (
        <li key={device.id}>
          <button
            className={'device-row ' + (selectedId === device.id ? 'selected' : '')}
            onClick={() => onSelect(device.id)}
            aria-pressed={selectedId === device.id}
          >
            <span className={'device-dot ' + device.status}>●</span>
            <span className="device-copy">
              <strong>{device.name}</strong>
              <small>{device.location} · {device.type}</small>
            </span>
            <span>{device.temperature.toFixed(1)}°</span>
          </button>
        </li>
      ))}
    </ul>
  );
}