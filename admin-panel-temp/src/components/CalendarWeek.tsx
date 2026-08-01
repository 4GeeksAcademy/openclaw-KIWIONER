'use client';

import { useState, useCallback, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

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

export interface CalendarWeekHandle {
  syncPendingMoves: () => Promise<void>;
  pendingCount: number;
}

interface Props {
  events: CalendarEvent[];
  loading?: boolean;
  onRefresh?: () => void;
  onEventMove?: (id: string, start: string, end: string) => Promise<void>;
  onEventUpdate?: (id: string, data: { summary?: string; description?: string; start?: string; end?: string }) => Promise<void>;
  onEventDelete?: (id: string) => Promise<void>;
  onNavigateToDate?: (date: Date) => void;
  onMovePendingChange?: (pending: boolean) => void;
  currentDate: Date;
  weekRange: { start: Date; end: Date; days: Date[] };
}

const DAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MAX_HOUR = 20;
const HOURS = Array.from({ length: MAX_HOUR }, (_, i) => i);
const TZ_OFFSET = '+02:00'; // Europe/Madrid summer

function formatHour(hour: number): string {
  return `${hour.toString().padStart(2, '0')}:00`;
}

function isToday(d: Date): boolean {
  const now = new Date();
  return d.getFullYear() === now.getFullYear()
    && d.getMonth() === now.getMonth()
    && d.getDate() === now.getDate();
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

/** Extract local (Madrid) hour from an ISO string, ignoring JS timezone conversion */
function parseLocalHour(iso: string): number {
  const m = iso.match(/T(\d{2}):(\d{2})/);
  if (!m) return 0;
  return parseInt(m[1], 10) + parseInt(m[2], 10) / 60;
}

/** Extract local (Madrid) date as { year, month, day } from an ISO string */
function parseLocalDate(iso: string): { year: number; month: number; day: number } {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return { year: 1970, month: 1, day: 1 };
  return { year: parseInt(m[1], 10), month: parseInt(m[2], 10), day: parseInt(m[3], 10) };
}

/** Build an ISO string with explicit Madrid offset from a Date (used for its date components) and local hour */
function buildISOString(date: Date, hour: number): string {
  const y = date.getFullYear();
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(Math.floor(hour)).padStart(2, '0');
  const min = String(Math.round((hour % 1) * 60)).padStart(2, '0');
  return `${y}-${mo}-${d}T${h}:${min}:00${TZ_OFFSET}`;
}

/** Check if ISO string date part matches a Date day */
function isoMatchesDay(iso: string, day: Date): boolean {
  const ld = parseLocalDate(iso);
  return ld.year === day.getFullYear()
    && ld.month === day.getMonth() + 1
    && ld.day === day.getDate();
}

function getEventPosition(event: CalendarEvent, day: Date): { top: number; height: number } | null {
  const startHour = parseLocalHour(event.start);
  const endHour = parseLocalHour(event.end);
  const dayStart = 0;
  const dayEnd = MAX_HOUR;

  if (!isoMatchesDay(event.start, day) && !isoMatchesDay(event.end, day)) return null;

  // If the event spans multiple days, clamp to this day
  const effectiveStart = isoMatchesDay(event.start, day) ? startHour : 0;
  const effectiveEnd = isoMatchesDay(event.end, day) ? endHour : MAX_HOUR;

  if (effectiveStart >= dayEnd || effectiveEnd <= dayStart) return null;

  const top = (Math.max(dayStart, effectiveStart) / MAX_HOUR) * 100;
  const height = ((Math.min(dayEnd, effectiveEnd) - Math.max(dayStart, effectiveStart)) / MAX_HOUR) * 100;
  return { top, height: Math.max(height, 2.5) };
}

const COLORS = [
  { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/30' },
  { bg: 'bg-status-success/10', text: 'text-status-success', border: 'border-status-success/30' },
  { bg: 'bg-status-warning/10', text: 'text-status-warning', border: 'border-status-warning/30' },
  { bg: 'bg-[#a78bfa]/10', text: 'text-[#a78bfa]', border: 'border-[#a78bfa]/30' },
  { bg: 'bg-[#f472b6]/10', text: 'text-[#f472b6]', border: 'border-[#f472b6]/30' },
  { bg: 'bg-[#fb923c]/10', text: 'text-[#fb923c]', border: 'border-[#fb923c]/30' },
];

const CalendarWeek = forwardRef<CalendarWeekHandle, Props>(function CalendarWeek({
  events: externalEvents,
  loading,
  onRefresh,
  onEventMove,
  onEventUpdate,
  onEventDelete,
  onNavigateToDate,
  onMovePendingChange,
  currentDate,
  weekRange,
}, ref) {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showEventDetail, setShowEventDetail] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editingLoading, setEditingLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [localEvents, setLocalEvents] = useState<CalendarEvent[]>(externalEvents);
  const [movePending, setMovePending] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  // Pending moves accumulator — events modified locally but not yet synced
  const pendingMovesRef = useRef<Map<string, { start: string; end: string }>>(new Map());

  // Helper to update pending count & ids reactively
  const markPending = useCallback((id: string, start: string, end: string) => {
    pendingMovesRef.current.set(id, { start, end });
    setPendingCount(pendingMovesRef.current.size);
    setPendingIds(new Set(pendingMovesRef.current.keys()));
  }, []);

  const clearPending = useCallback(() => {
    pendingMovesRef.current = new Map();
    setPendingCount(0);
    setPendingIds(new Set());
  }, []);

  // Drag state — target uses a Date object so it can span any week
  const [isDragging, setIsDragging] = useState(false);
  const [dragEvent, setDragEvent] = useState<CalendarEvent | null>(null);
  const [dragOrigin, setDragOrigin] = useState<{ dayIdx: number; hour: number } | null>(null);
  const [dragTarget, setDragTarget] = useState<{ day: Date; hour: number } | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  const gridRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Sync local events with external (only on initial load / manual refresh)
  useEffect(() => {
    setLocalEvents(externalEvents);
    clearPending();
  }, [externalEvents, clearPending]);

  // Notify parent of move-pending state
  useEffect(() => {
    onMovePendingChange?.(movePending);
  }, [movePending, onMovePendingChange]);

  // Expose sync method to parent
  useImperativeHandle(ref, () => ({
    syncPendingMoves: async () => {
      const pending = pendingMovesRef.current;
      if (pending.size === 0 || !onEventMove) return;

      setMovePending(true);
      const entries = Array.from(pending.entries());
      let hasError = false;

      for (const [id, { start, end }] of entries) {
        try {
          await onEventMove(id, start, end);
        } catch {
          hasError = true;
          break;
        }
      }

      clearPending();
      setMovePending(false);

      if (hasError) {
        throw new Error('Error al sincronizar algunos eventos');
      }
    },
    get pendingCount() {
      return pendingMovesRef.current.size;
    },
  }), [onEventMove, clearPending]);

  // Get events for a specific day (using local date parsing)
  const getEventsForDay = useCallback((day: Date): CalendarEvent[] => {
    return localEvents.filter(ev => {
      const ld1 = parseLocalDate(ev.start);
      const ld2 = parseLocalDate(ev.end);
      const d = { year: day.getFullYear(), month: day.getMonth() + 1, day: day.getDate() };
      // Check if any part of the event overlaps this day
      const startNum = ld1.year * 10000 + ld1.month * 100 + ld1.day;
      const endNum = ld2.year * 10000 + ld2.month * 100 + ld2.day;
      const dayNum = d.year * 10000 + d.month * 100 + d.day;
      return startNum <= dayNum && endNum >= dayNum;
    });
  }, [localEvents]);

  // Calculate hour from mouse Y position relative to a day column
  const getHourFromY = useCallback((clientY: number, dayIdx: number): number => {
    const dayEl = dayRefs.current[dayIdx];
    if (!dayEl) return 0;
    const rect = dayEl.getBoundingClientRect();
    const relativeY = clientY - rect.top;
    const hour = (relativeY / rect.height) * MAX_HOUR;
    return Math.max(0, Math.min(MAX_HOUR - 0.5, Math.round(hour * 2) / 2));
  }, []);

  // Calculate new event times given target Date and hour (local Madrid time)
  const calculateNewTimes = useCallback((event: CalendarEvent, targetDay: Date, targetHour: number): { start: string; end: string } => {
    const origStartHour = parseLocalHour(event.start);
    const origEndHour = parseLocalHour(event.end);
    const durationHours = origEndHour - origStartHour;

    const newStartISO = buildISOString(targetDay, targetHour);
    const newEndHour = Math.min(targetHour + durationHours, 24);
    const newEndISO = buildISOString(
      newEndHour >= 24
        ? new Date(targetDay.getFullYear(), targetDay.getMonth(), targetDay.getDate() + 1)
        : targetDay,
      newEndHour >= 24 ? newEndHour - 24 : newEndHour
    );

    return { start: newStartISO, end: newEndISO };
  }, []);

  // Resolve the target date from mouse position (inside or outside the grid)
  const resolveTarget = useCallback((clientX: number, clientY: number): { day: Date; hour: number } | null => {
    // Try exact column hit first
    for (let i = 0; i < 7; i++) {
      const el = dayRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (clientX >= rect.left && clientX <= rect.right) {
        const hour = getHourFromY(clientY, i) - dragOffset;
        return {
          day: weekRange.days[i],
          hour: Math.max(0, Math.min(MAX_HOUR - 0.5, Math.round(hour * 2) / 2)),
        };
      }
    }

    // Outside the 7 columns — calculate day offset from grid bounds
    const firstCol = dayRefs.current[0];
    const lastCol = dayRefs.current[6];
    if (!firstCol || !lastCol) return null;

    const firstRect = firstCol.getBoundingClientRect();
    const lastRect = lastCol.getBoundingClientRect();
    const colWidth = (lastRect.right - firstRect.left) / 7;

    let dayOffset = 0;
    let nearestColIdx = 0;

    if (clientX < firstRect.left) {
      dayOffset = -Math.max(1, Math.ceil((firstRect.left - clientX) / colWidth));
      nearestColIdx = 0;
    } else if (clientX > lastRect.right) {
      dayOffset = Math.max(1, Math.ceil((clientX - lastRect.right) / colWidth));
      nearestColIdx = 6;
    } else {
      return null;
    }

    const baseDay = dayOffset > 0 ? weekRange.days[6] : weekRange.days[0];
    const targetDate = new Date(baseDay);
    targetDate.setDate(baseDay.getDate() + dayOffset);

    const hour = getHourFromY(clientY, nearestColIdx) - dragOffset;
    return {
      day: targetDate,
      hour: Math.max(0, Math.min(MAX_HOUR - 0.5, Math.round(hour * 2) / 2)),
    };
  }, [weekRange.days, getHourFromY, dragOffset]);

  // --- Drag & Drop handlers ---

  const handleMouseDown = useCallback((e: React.MouseEvent, ev: CalendarEvent, dayIdx: number) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const dayEl = dayRefs.current[dayIdx];
    if (!dayEl) return;
    const rect = dayEl.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    const hour = (relativeY / rect.height) * MAX_HOUR;

    const eventStartHour = parseLocalHour(ev.start);
    const offset = hour - eventStartHour;

    setIsDragging(true);
    setDragEvent(ev);
    setDragOrigin({ dayIdx, hour: eventStartHour });
    setDragTarget(null);
    setDragOffset(offset);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !dragEvent || !gridRef.current) return;
    const target = resolveTarget(e.clientX, e.clientY);
    if (target) setDragTarget(target);
  }, [isDragging, dragEvent, resolveTarget]);

  const handleMouseUp = useCallback(async () => {
    if (!isDragging || !dragEvent || !dragTarget) {
      setIsDragging(false);
      setDragEvent(null);
      setDragOrigin(null);
      setDragTarget(null);
      return;
    }

    const { start: newStart, end: newEnd } = calculateNewTimes(dragEvent, dragTarget.day, dragTarget.hour);

    // Update local state optimistically (no API call)
    const updatedEvent: CalendarEvent = {
      ...dragEvent,
      start: newStart,
      end: newEnd,
    };
    setLocalEvents(prev =>
      prev.map(ev => ev.id === dragEvent.id ? updatedEvent : ev)
    );

    // Accumulate pending move
    markPending(dragEvent.id, newStart, newEnd);

    setIsDragging(false);
    setDragEvent(null);
    setDragOrigin(null);
    setDragTarget(null);

    // Navigate if target is outside current week
    if (onNavigateToDate) {
      const inCurrentWeek = weekRange.days.some(d => isSameDay(d, dragTarget.day));
      if (!inCurrentWeek) {
        onNavigateToDate(dragTarget.day);
      }
    }
  }, [isDragging, dragEvent, dragTarget, calculateNewTimes, markPending, onNavigateToDate, weekRange.days]);

  // Global mouse listeners for drag outside the grid
  useEffect(() => {
    if (!isDragging) return;

    const handleGlobalMove = (e: MouseEvent) => {
      if (!gridRef.current || !dragEvent) return;
      const target = resolveTarget(e.clientX, e.clientY);
      if (target) setDragTarget(target);
    };

    const handleGlobalUp = async () => {
      if (!dragEvent || !dragTarget) {
        setIsDragging(false);
        setDragEvent(null);
        setDragOrigin(null);
        setDragTarget(null);
        return;
      }

      const { start: newStart, end: newEnd } = calculateNewTimes(dragEvent, dragTarget.day, dragTarget.hour);

      // Update local state optimistically (no API call)
      const updatedEvent: CalendarEvent = {
        ...dragEvent,
        start: newStart,
        end: newEnd,
      };
      setLocalEvents(prev =>
        prev.map(ev => ev.id === dragEvent.id ? updatedEvent : ev)
      );

      // Accumulate pending move
      markPending(dragEvent.id, newStart, newEnd);

      setIsDragging(false);
      setDragEvent(null);
      setDragOrigin(null);
      setDragTarget(null);

      // Navigate if target is outside current week
      if (onNavigateToDate) {
        const inCurrentWeek = weekRange.days.some(d => isSameDay(d, dragTarget.day));
        if (!inCurrentWeek) {
          onNavigateToDate(dragTarget.day);
        }
      }
    };

    window.addEventListener('mousemove', handleGlobalMove);
    window.addEventListener('mouseup', handleGlobalUp);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMove);
      window.removeEventListener('mouseup', handleGlobalUp);
    };
  }, [isDragging, dragEvent, dragTarget, dragOffset, resolveTarget, calculateNewTimes, markPending, onNavigateToDate, weekRange.days]);

  const handleEventClick = (ev: CalendarEvent) => {
    if (!isDragging) {
      setSelectedEvent(ev);
      setEditMode(false);
      setEditTitle(ev.title);
      setEditDescription(ev.description);
      // Convert ISO to local datetime-local format
      const ld = parseLocalDate(ev.start);
      const lh = parseLocalHour(ev.start);
      const startH = String(Math.floor(lh)).padStart(2, '0');
      const startM = String(Math.round((lh % 1) * 60)).padStart(2, '0');
      const startStr = `${ld.year}-${String(ld.month).padStart(2, '0')}-${String(ld.day).padStart(2, '0')}T${startH}:${startM}`;

      const ed = parseLocalDate(ev.end);
      const eh = parseLocalHour(ev.end);
      const endH = String(Math.floor(eh)).padStart(2, '0');
      const endM = String(Math.round((eh % 1) * 60)).padStart(2, '0');
      const endStr = `${ed.year}-${String(ed.month).padStart(2, '0')}-${String(ed.day).padStart(2, '0')}T${endH}:${endM}`;

      setEditStart(startStr);
      setEditEnd(endStr);
      setEditError('');
      setShowEventDetail(true);
    }
  };

  // Drag preview for ghost & drop zone
  const getDragPreview = () => {
    if (!isDragging || !dragEvent || !dragTarget) return null;

    const origStartHour = parseLocalHour(dragEvent.start);
    const origEndHour = parseLocalHour(dragEvent.end);
    const durationHours = origEndHour - origStartHour;

    const top = (dragTarget.hour / MAX_HOUR) * 100;
    const height = (durationHours / MAX_HOUR) * 100;

    return { top, height: Math.max(height, 2.5) };
  };

  const dragPreview = getDragPreview();

  const isDragTargetDay = (dayIdx: number): boolean => {
    if (!isDragging || !dragTarget) return false;
    return isSameDay(dragTarget.day, weekRange.days[dayIdx]);
  };

  return (
    <div className="space-y-4">
      {/* Leyenda */}
      <div className="flex items-center gap-4 text-mono-label text-mono-label text-on-surface-variant">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-primary/30" /> Evento
        </span>
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">drag_indicator</span> Arrastra para mover entre días, horas y semanas
        </span>
        {pendingCount > 0 && (
          <span className="flex items-center gap-1 text-status-warning">
            <span className="material-symbols-outlined text-[14px]">edit_note</span>
            {pendingCount} cambio{pendingCount !== 1 ? 's' : ''} sin guardar
          </span>
        )}
      </div>

      {/* Calendario Semanal */}
      <div
        ref={gridRef}
        className={`bg-surface-container border border-surface-border rounded-xl overflow-hidden select-none ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Cabecera de días */}
        <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-surface-border">
          <div className="p-2 border-r border-surface-border" />
          {weekRange.days.map((day, i) => (
            <div
              key={i}
              className={`p-2 text-center border-r last:border-r-0 border-surface-border transition-colors ${
                isToday(day) ? 'bg-primary/5' : ''
              } ${isDragTargetDay(i) ? 'bg-primary/10' : ''}`}
            >
              <p className="font-mono-label text-mono-label text-on-surface-variant">{DAY_NAMES[i]}</p>
              <p className={`font-headline-sm text-headline-sm mt-0.5 ${
                isToday(day) ? 'text-primary' : 'text-on-surface'
              }`}>
                {day.getDate()}
              </p>
            </div>
          ))}
        </div>

        {/* Grid de horas */}
        <div className="relative grid grid-cols-[60px_repeat(7,1fr)]">
          {/* Columna de horas */}
          <div className="border-r border-surface-border">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-12 border-b border-surface-border/50 flex items-start justify-end pr-2 pt-0"
              >
                <span className="font-mono-label text-mono-label text-on-surface-variant text-[10px] -mt-2">
                  {formatHour(hour)}
                </span>
              </div>
            ))}
          </div>

          {/* Columnas de días */}
          {weekRange.days.map((day, dayIdx) => {
            const dayEvents = getEventsForDay(day);
            const isTarget = isDragTargetDay(dayIdx);

            return (
              <div
                key={dayIdx}
                ref={(el) => { dayRefs.current[dayIdx] = el; }}
                className={`relative border-r last:border-r-0 border-surface-border transition-colors ${
                  isToday(day) ? 'bg-primary/[0.02]' : ''
                } ${isTarget ? 'bg-primary/[0.06]' : ''}`}
              >
                {/* Líneas de hora */}
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    className={`h-12 border-b border-surface-border/50 ${
                      isToday(day) && hour === new Date().getHours() ? 'border-primary/30' : ''
                    }`}
                  />
                ))}

                {/* Línea de hora actual — show based on local Madrid time */}
                {isToday(day) && (() => {
                  const madridStr = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false });
                  const [mh, mm] = madridStr.split(':').map(Number);
                  const madridHour = mh + mm / 60;
                  return madridHour < MAX_HOUR ? (
                    <div
                      className="absolute left-0 right-0 h-0.5 bg-primary z-10 pointer-events-none"
                      style={{ top: `${(madridHour / MAX_HOUR) * 100}%` }}
                    >
                      <div className="w-2 h-2 rounded-full bg-primary absolute -left-1 -top-[3px]" />
                    </div>
                  ) : null;
                })()}

                {/* Drop zone highlight */}
                {isTarget && dragPreview && (
                  <div
                    className="absolute left-0 right-0 border-t-2 border-primary/50 z-15 pointer-events-none"
                    style={{ top: `${dragPreview.top}%` }}
                  >
                    <div className="w-2 h-2 rounded-full bg-primary/50 absolute -left-1 -top-[5px]" />
                  </div>
                )}

                {/* Eventos */}
                {dayEvents.map((ev, evIdx) => {
                  const pos = getEventPosition(ev, day);
                  if (!pos) return null;

                  const color = COLORS[evIdx % COLORS.length];
                  const startHour = parseLocalHour(ev.start);
                  const endHour = parseLocalHour(ev.end);
                  const startStr = `${Math.floor(startHour).toString().padStart(2, '0')}:${(startHour % 1 === 0.5 ? '30' : '00')}`;
                  const endStr = `${Math.floor(endHour).toString().padStart(2, '0')}:${(endHour % 1 === 0.5 ? '30' : '00')}`;

                  const isBeingDragged = isDragging && dragEvent?.id === ev.id;
                  const isPending = pendingIds.has(ev.id) && !isBeingDragged;

                  return (
                    <div
                      key={ev.id}
                      onMouseDown={(e) => handleMouseDown(e, ev, dayIdx)}
                      onClick={() => handleEventClick(ev)}
                      className={`absolute left-0.5 right-0.5 rounded-lg px-1.5 py-0.5 overflow-hidden cursor-grab active:cursor-grabbing select-none transition-shadow ${
                        isBeingDragged
                          ? 'opacity-40 shadow-none'
                          : 'hover:shadow-lg hover:z-30'
                      } ${color.bg} ${color.border} border z-20 ${
                        isPending ? 'ring-2 ring-status-warning/50' : ''
                      }`}
                      style={{
                        top: `${pos.top}%`,
                        height: `max(${pos.height}%, 18px)`,
                        touchAction: 'none',
                      }}
                      title={`${ev.title}\n${startStr} - ${endStr}\nArrastra para mover`}
                    >
                      <div className="flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[8px] opacity-40">drag_indicator</span>
                        {isPending && (
                          <span className="material-symbols-outlined text-[8px] text-status-warning">edit_note</span>
                        )}
                        <p className={`font-mono-label text-mono-label ${color.text} truncate text-[10px] leading-tight`}>
                          {startStr}
                        </p>
                      </div>
                      <p className={`text-[11px] leading-tight ${color.text} truncate font-medium`}>
                        {ev.title}
                      </p>
                      {pos.height > 4 && (
                        <p className="font-mono-label text-mono-label text-on-surface-variant truncate text-[9px] leading-tight">
                          {startStr} - {endStr}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Drag ghost flotante */}
      {isDragging && dragEvent && dragTarget && dragPreview && (
        <div
          className="fixed pointer-events-none z-50 rounded-lg px-2 py-1 border bg-surface-container-highest/90 border-primary/50 shadow-2xl backdrop-blur-sm"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            minWidth: '140px',
          }}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[14px] text-primary">drag_indicator</span>
            <div>
              <p className="text-body-sm text-on-surface font-medium truncate max-w-[200px]">
                {dragEvent.title}
              </p>
              <p className="font-mono-label text-mono-label text-primary">
                {dragTarget.day.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}
                {' '}
                {Math.floor(dragTarget.hour).toString().padStart(2, '0')}:
                {(dragTarget.hour % 1 === 0.5 ? '30' : '00')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalle/edición de evento */}
      {showEventDetail && selectedEvent && !isDragging && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowEventDetail(false)}>
          <div
            className="bg-surface-container-highest border border-surface-border rounded-2xl p-6 max-w-lg w-full mx-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary">
                    {editMode ? 'edit' : 'event'}
                  </span>
                </div>
                {editMode ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="font-headline-sm text-headline-sm text-on-surface bg-transparent border-b border-primary/30 outline-none focus:border-primary flex-1 min-w-0"
                    placeholder="Título del evento"
                    autoFocus
                  />
                ) : (
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">{selectedEvent.title}</h3>
                )}
              </div>
              <button
                onClick={() => setShowEventDetail(false)}
                className="p-1 hover:bg-surface-container-high rounded-lg transition-colors"
              >
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>

            {/* Cuerpo */}
            <div className="space-y-4">
              {/* Fecha y hora */}
              {editMode ? (
                <>
                  <div>
                    <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Inicio</label>
                    <input
                      type="datetime-local"
                      value={editStart}
                      onChange={(e) => setEditStart(e.target.value)}
                      className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none focus:border-primary/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Fin</label>
                    <input
                      type="datetime-local"
                      value={editEnd}
                      onChange={(e) => setEditEnd(e.target.value)}
                      className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface outline-none focus:border-primary/50 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="font-mono-label text-mono-label text-on-surface-variant block mb-1">Descripción</label>
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Descripción (opcional)"
                      className="w-full bg-surface-container-high border border-surface-border rounded-xl px-3 py-2 text-body-sm text-on-surface placeholder:text-on-surface-variant outline-none resize-none h-20 focus:border-primary/50 transition-colors"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant flex-shrink-0 mt-0.5">schedule</span>
                    <div>
                      <p className="text-body-sm text-on-surface">
                        {new Date(selectedEvent.start).toLocaleDateString('es-ES', {
                          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                        })}
                      </p>
                      <p className="font-mono-label text-mono-label text-on-surface-variant">
                        {new Date(selectedEvent.start).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        {' — '}
                        {new Date(selectedEvent.end).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {selectedEvent.description && (
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-[18px] text-on-surface-variant flex-shrink-0 mt-0.5">description</span>
                      <p className="text-body-sm text-on-surface-variant whitespace-pre-wrap">{selectedEvent.description}</p>
                    </div>
                  )}

                  {selectedEvent.hangoutLink && (
                    <div className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-[18px] text-status-success flex-shrink-0 mt-0.5">videocam</span>
                      <a
                        href={selectedEvent.hangoutLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body-sm text-primary hover:underline"
                      >
                        Unirse a Google Meet
                      </a>
                    </div>
                  )}
                </>
              )}

              {editError && (
                <p className="text-body-sm text-status-error">{editError}</p>
              )}
            </div>

            {/* Botones */}
            <div className="flex items-center gap-3 mt-6">
              {editMode ? (
                <>
                  <button
                    onClick={async () => {
                      if (!selectedEvent) return;
                      if (!editTitle.trim()) {
                        setEditError('El título no puede estar vacío');
                        return;
                      }
                      if (!editStart || !editEnd) {
                        setEditError('La fecha de inicio y fin son requeridas');
                        return;
                      }
                      if (new Date(editStart) >= new Date(editEnd)) {
                        setEditError('La fecha de fin debe ser posterior a la de inicio');
                        return;
                      }

                      setEditingLoading(true);
                      setEditError('');

                      // Build ISO strings with Madrid offset
                      const startWithTZ = editStart + ':00+02:00';
                      const endWithTZ = editEnd + ':00+02:00';

                      const updateData: Record<string, string> = {};
                      if (editTitle !== selectedEvent.title) updateData.summary = editTitle;
                      if (editDescription !== selectedEvent.description) updateData.description = editDescription;
                      if (startWithTZ !== selectedEvent.start) updateData.start = startWithTZ;
                      if (endWithTZ !== selectedEvent.end) updateData.end = endWithTZ;

                      if (Object.keys(updateData).length === 0) {
                        setEditMode(false);
                        setEditingLoading(false);
                        return;
                      }

                      try {
                        if (onEventUpdate) {
                          await onEventUpdate(selectedEvent.id, updateData);
                        } else {
                          // Fallback: direct PATCH
                          const res = await fetch('/api/calendar', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: selectedEvent.id, ...updateData }),
                          });
                          if (!res.ok) throw new Error('Error al guardar');
                        }

                        // Update local state
                        setLocalEvents(prev =>
                          prev.map(ev =>
                            ev.id === selectedEvent.id
                              ? {
                                  ...ev,
                                  title: editTitle.trim(),
                                  description: editDescription,
                                  start: startWithTZ,
                                  end: endWithTZ,
                                }
                              : ev
                          )
                        );

                        // Update selectedEvent in place
                        setSelectedEvent(prev =>
                          prev ? {
                            ...prev,
                            title: editTitle.trim(),
                            description: editDescription,
                            start: startWithTZ,
                            end: endWithTZ,
                          } : null
                        );

                        setEditMode(false);
                      } catch (err) {
                        setEditError('Error al guardar los cambios. Intenta de nuevo.');
                        console.error('Update error:', err);
                      } finally {
                        setEditingLoading(false);
                      }
                    }}
                    disabled={editingLoading}
                    className="flex items-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors disabled:opacity-50"
                  >
                    {editingLoading ? (
                      <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                    ) : (
                      <span className="material-symbols-outlined text-[16px]">save</span>
                    )}
                    {editingLoading ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                  <button
                    onClick={() => {
                      setEditMode(false);
                      setEditError('');
                      if (selectedEvent) {
                        setEditTitle(selectedEvent.title);
                        setEditDescription(selectedEvent.description);
                        const ld = parseLocalDate(selectedEvent.start);
                        const lh = parseLocalHour(selectedEvent.start);
                        const startH = String(Math.floor(lh)).padStart(2, '0');
                        const startM = String(Math.round((lh % 1) * 60)).padStart(2, '0');
                        setEditStart(`${ld.year}-${String(ld.month).padStart(2, '0')}-${String(ld.day).padStart(2, '0')}T${startH}:${startM}`);
                        const ed = parseLocalDate(selectedEvent.end);
                        const eh = parseLocalHour(selectedEvent.end);
                        const endH = String(Math.floor(eh)).padStart(2, '0');
                        const endM = String(Math.round((eh % 1) * 60)).padStart(2, '0');
                        setEditEnd(`${ed.year}-${String(ed.month).padStart(2, '0')}-${String(ed.day).padStart(2, '0')}T${endH}:${endM}`);
                      }
                    }}
                    className="text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setEditMode(true)}
                    className="flex items-center gap-2 bg-primary text-on-primary font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-primary-fixed transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    Editar
                  </button>
                  {selectedEvent.htmlLink && (
                    <a
                      href={selectedEvent.htmlLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 bg-surface-container-high text-on-surface font-mono-label text-mono-label px-4 py-2 rounded-xl hover:bg-surface-container-highest transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                      Abrir en Calendar
                    </a>
                  )}
                  <button
                    onClick={() => setShowEventDetail(false)}
                    className="text-body-sm text-on-surface-variant hover:text-on-surface transition-colors"
                  >
                    Cerrar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default CalendarWeek;