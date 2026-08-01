'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Card from '@/components/Card';
import CalendarWeek, { CalendarWeekHandle } from '@/components/CalendarWeek';

function getWeekRange(date: Date): { start: Date; end: Date; days: Date[] } {
  const dayOfWeek = date.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(date);
  monday.setDate(date.getDate() + mondayOffset);
  monday.setHours(0, 0, 0, 0);

  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push(d);
  }

  return { start: monday, end: new Date(days[6]), days };
}

function formatMonthLabel(days: Date[]): string {
  const start = days[0];
  const end = days[6];
  const opts: Intl.DateTimeFormatOptions = { month: 'long', year: 'numeric' };
  if (start.getMonth() === end.getMonth()) {
    return start.toLocaleDateString('es-ES', opts);
  }
  return `${start.toLocaleDateString('es-ES', { month: 'short' })} - ${end.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })}`;
}

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  start: string;
  end: string;
  isAllDay: boolean;
  hangoutLink: string | null;
  htmlLink: string | null;
}

export default function CalendarioPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [movePending, setMovePending] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const calendarRef = useRef<CalendarWeekHandle>(null);

  const weekRange = useMemo(() => getWeekRange(currentDate), [currentDate]);

  const goPrevWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
  };

  const goNextWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
  };

  const goToday = () => {
    setCurrentDate(new Date());
  };

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/calendar');
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const json = await res.json();
      setEvents(json.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar eventos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleCreate = async () => {
    if (!newTitle.trim() || !newStart) return;
    try {
      setCreating(true);
      setCreated(false);

      // Build ISO strings with Madrid timezone offset
      const startISO = newStart + ':00+02:00';
      const endISO = newEnd ? newEnd + ':00+02:00' : null;

      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          start: startISO,
          end: endISO,
          timeZone: 'Europe/Madrid',
        }),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      setNewTitle('');
      setNewDesc('');
      setNewStart('');
      setNewEnd('');
      setCreated(true);
      setTimeout(() => setCreated(false), 3000);
      fetchEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear evento');
    } finally {
      setCreating(false);
    }
  };

  if (loading && events.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-body-sm text-on-surface-variant">Cargando calendario...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline-md text-headline-md text-on-surface">Calendario</h1>
          <p className="text-body-sm text-on-surface-variant mt-1">
            Eventos reales de Google Calendar — vista semanal
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={async () => {
              try {
                setSyncing(true);
                await calendarRef.current?.syncPendingMoves();
                await fetchEvents();
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Error al sincronizar');
              } finally {
                setSyncing(false);
              }
            }}
            disabled={syncing}
            className="flex items-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-3 py-2 rounded-xl hover:bg-primary-fixed transition-colors disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-[16px] ${syncing ? 'animate-spin' : ''}`}>sync</span>
            {syncing ? 'Guardando...' : 'Guardar'}
          </button>
          <button
            onClick={fetchEvents}
            disabled={loading}
            className="flex items-center gap-2 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-3 py-2 rounded-xl hover:bg-surface-container-highest transition-colors"
          >
            <span className={`material-symbols-outlined text-[16px] ${loading ? 'animate-spin' : ''}`}>refresh</span>
            Recargar
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-surface-container border border-status-warning/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="material-symbols-outlined text-status-warning">warning</span>
          <p className="text-body-sm text-on-surface-variant">{error}</p>
        </div>
      )}

      {created && (
        <div className="bg-surface-container border border-status-success/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="material-symbols-outlined text-status-success">check_circle</span>
          <p className="text-body-sm text-on-surface-variant">Evento creado en Google Calendar</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CalendarWeek
            ref={calendarRef}
            events={events}
            loading={loading}
            onRefresh={fetchEvents}
            onEventMove={async (id, start, end) => {
              const res = await fetch('/api/calendar', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, start, end }),
              });
              if (!res.ok) throw new Error('Error al mover evento');
            }}
            onEventUpdate={async (id, data) => {
              const res = await fetch('/api/calendar', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, ...data }),
              });
              if (!res.ok) throw new Error('Error al actualizar evento');
            }}
            onNavigateToDate={(date) => setCurrentDate(date)}
            onMovePendingChange={setMovePending}
            currentDate={currentDate}
            weekRange={weekRange}
          />
        </div>

        <div className="space-y-4">
          {/* Indicador de guardado */}
          {movePending && (
            <div className="bg-surface-container border border-primary/30 rounded-xl px-4 py-3 flex items-center gap-3 animate-pulse">
              <span className="material-symbols-outlined text-primary text-[18px]">sync</span>
              <p className="text-body-sm text-on-surface-variant">Guardando cambio en Google Calendar...</p>
            </div>
          )}

          {/* Navegación semanal */}
          <Card title="Navegación" icon="calendar_month">
            <div className="mt-2 space-y-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={goPrevWeek}
                  className="flex items-center justify-center gap-1 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-2.5 py-1.5 rounded-xl hover:bg-surface-container-highest transition-colors flex-1"
                >
                  <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                  Anterior
                </button>
                <button
                  onClick={goNextWeek}
                  className="flex items-center justify-center gap-1 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-2.5 py-1.5 rounded-xl hover:bg-surface-container-highest transition-colors flex-1"
                >
                  Siguiente
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </button>
              </div>
              <button
                onClick={goToday}
                className="w-full bg-primary text-on-primary font-mono-label text-mono-label px-3 py-2 rounded-xl hover:bg-primary-fixed transition-colors"
              >
                <span className="flex items-center justify-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">today</span>
                  Ir a hoy
                </span>
              </button>
              <div className="text-center">
                <p className="font-headline-sm text-headline-sm text-on-surface capitalize">
                  {formatMonthLabel(weekRange.days)}
                </p>
              </div>
            </div>
          </Card>

          <Card title="Crear Evento" icon="event">
            <div className="mt-2 space-y-3">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Título del evento"
                className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant outline-none focus:border-primary/50 transition-colors"
              />
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Descripción (opcional)"
                className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant outline-none resize-none h-16 focus:border-primary/50 transition-colors"
              />
              <div>
                <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Inicio</label>
                <input
                  type="datetime-local"
                  value={newStart}
                  onChange={(e) => setNewStart(e.target.value)}
                  className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none focus:border-primary/50 transition-colors"
                />
              </div>
              <div>
                <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Fin</label>
                <input
                  type="datetime-local"
                  value={newEnd}
                  onChange={(e) => setNewEnd(e.target.value)}
                  className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none focus:border-primary/50 transition-colors"
                />
              </div>
              <button
                onClick={handleCreate}
                disabled={creating || !newTitle.trim() || !newStart}
                className="w-full flex items-center justify-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {creating ? 'hourglass_top' : 'add'}
                </span>
                {creating ? 'Creando...' : 'Crear en Google Calendar'}
              </button>
              <button
                onClick={() => {
                  // Pre-fill with current date/time in Madrid
                  const now = new Date();
                  const madridStr = now.toLocaleString('en-CA', { timeZone: 'Europe/Madrid', hour12: false });
                  const [datePart, timePart] = madridStr.split(', ');
                  const [h, m] = timePart.split(':').map(Number);
                  // Round to next hour
                  const nextHour = Math.floor(h) + 1;
                  const startStr = `${datePart}T${String(nextHour).padStart(2, '0')}:00`;
                  const endStr = `${datePart}T${String(nextHour + 1).padStart(2, '0')}:00`;
                  setNewStart(startStr);
                  setNewEnd(endStr);
                }}
                className="w-full flex items-center justify-center gap-2 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-surface-container-highest transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                Ahora +1h
              </button>
            </div>
          </Card>

          <Card title="Resumen" icon="analytics">
            <div className="space-y-2 text-body-sm mt-2">
              <p className="text-on-surface-variant">
                Total eventos: <span className="text-on-surface font-medium">{events.length}</span>
              </p>
              <p className="text-on-surface-variant">
                Eventos hoy: <span className="text-on-surface">{events.filter(e => e.start.startsWith(new Date().toISOString().slice(0, 10))).length}</span>
              </p>
              <p className="text-on-surface-variant">
                Semana: <span className="text-on-surface">{weekRange.days[0].getDate()} — {weekRange.days[6].getDate()}</span>
              </p>
              <div className="pt-3 border-t border-surface-border mt-3">
                <p className="text-body-sm text-on-surface-variant">
                  Los cambios se guardan automáticamente al soltar un evento arrastrado.
                  Usa <strong>Guardar</strong> arriba para enviar todos los cambios pendientes.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}