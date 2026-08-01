import type { ConnectionStatus } from '@/lib/types';

interface StatusBadgeProps {
  status: ConnectionStatus;
  label?: string;
  className?: string;
}

const statusConfig: Record<ConnectionStatus, { color: string; label: string }> = {
  active: { color: 'bg-status-success', label: 'Activo' },
  inactive: { color: 'bg-surface-container-high', label: 'Inactivo' },
  pending: { color: 'bg-status-warning', label: 'Pendiente' },
  error: { color: 'bg-status-error', label: 'Error' },
};

export default function StatusBadge({ status, label, className = '' }: StatusBadgeProps) {
  const cfg = statusConfig[status];

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono-label text-mono-label ${className}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.color}`} />
      <span className="text-on-surface-variant">{label || cfg.label}</span>
    </span>
  );
}