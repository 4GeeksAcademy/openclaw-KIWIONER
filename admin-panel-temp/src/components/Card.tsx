import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  value?: string | number;
  icon?: string;
  children?: ReactNode;
  className?: string;
  status?: 'success' | 'warning' | 'error' | 'info';
}

export default function Card({ title, value, icon, children, className = '', status }: CardProps) {
  const statusColors = {
    success: 'border-l-status-success',
    warning: 'border-l-status-warning',
    error: 'border-l-status-error',
    info: 'border-l-primary',
  };

  return (
    <div
      className={`bg-surface-container border border-surface-border rounded-xl p-4 ${
        status ? `border-l-4 ${statusColors[status]}` : ''
      } ${className}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-mono-label text-mono-label text-on-surface-variant uppercase tracking-wider">
            {title}
          </p>
          {value !== undefined && (
            <p className="font-display text-display text-on-surface mt-1">{value}</p>
          )}
        </div>
        {icon && (
          <span className="material-symbols-outlined text-[24px] text-primary">{icon}</span>
        )}
      </div>
      {children && <div className="mt-2 text-body-sm text-on-surface-variant">{children}</div>}
    </div>
  );
}