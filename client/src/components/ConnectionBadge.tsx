import type { ConnectionStatus } from '../types';

const labels: Record<ConnectionStatus, string> = {
  connecting: 'Conectando…',
  online: 'En línea',
  disconnected: 'Desconectado',
};

export function ConnectionBadge({ status }: { status: ConnectionStatus }) {
  return (
    <span className={'connection connection--' + status} role="status" aria-live="polite">
      <span className="dot" />
      {labels[status]}
    </span>
  );
}