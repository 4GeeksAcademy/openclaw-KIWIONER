import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

const MCPORTER = 'mcporter';
const MCP_CONFIG = '/root/.openclaw/workspace/config/mcporter.json';
const BASE_MULTI_TOOL = 'composio.COMPOSIO_MULTI_EXECUTE_TOOL';

interface CalendarEvent {
  id: string;
  summary?: string;
  title?: string;
  description: string;
  start: { dateTime: string; date?: string; timeZone: string };
  end: { dateTime: string; date?: string; timeZone: string };
  hangoutLink?: string;
  htmlLink?: string;
}

function execMcp(args: string): unknown {
  try {
    const raw = execSync(
      `${MCPORTER} call ${BASE_MULTI_TOOL} --args '${args.replace(/'/g, "'\\''")}' --output json --config ${MCP_CONFIG} 2>&1`,
      { timeout: 20000, encoding: 'utf-8' }
    );
    const parsed = JSON.parse(raw.trim());
    if (parsed.error) throw new Error(typeof parsed.error === 'string' ? parsed.error : JSON.stringify(parsed.error));
    return parsed;
  } catch (err) {
    console.error('mcporter error:', err instanceof Error ? err.message : err);
    throw err;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rangeParam = searchParams.get('range') || 'week';

  try {
    const now = new Date();
    let timeMin: string;
    let timeMax: string;

    if (rangeParam === 'week') {
      // Lunes de esta semana
      const dayOfWeek = now.getDay();
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const monday = new Date(now);
      monday.setDate(now.getDate() + mondayOffset);
      monday.setHours(0, 0, 0, 0);

      // Domingo de esta semana
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);

      timeMin = monday.toISOString();
      timeMax = sunday.toISOString();
    } else if (rangeParam === 'month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      timeMin = firstDay.toISOString();
      timeMax = lastDay.toISOString();
    } else {
      // 30 días alrededor
      timeMin = new Date(now.getTime() - 7 * 86400000).toISOString();
      timeMax = new Date(now.getTime() + 30 * 86400000).toISOString();
    }

    const result = execMcp(
      JSON.stringify({
        tools: [{
          tool_slug: 'GOOGLECALENDAR_EVENTS_LIST',
          arguments: {
            calendarId: 'primary',
            timeMin,
            timeMax,
            orderBy: 'startTime',
            singleEvents: true,
            maxResults: 100,
            timeZone: 'Europe/Madrid',
          },
        }],
      })
    ) as Record<string, unknown>;

    const items: CalendarEvent[] = (result as any)?.data?.results?.[0]?.response?.data?.items ?? [];

    const events = items.map((ev: CalendarEvent) => ({
      id: ev.id,
      title: ev.summary || ev.title || 'Sin título',
      description: ev.description || '',
      start: ev.start.dateTime || ev.start.date || '',
      end: ev.end.dateTime || ev.end.date || '',
      isAllDay: !ev.start.dateTime,
      hangoutLink: ev.hangoutLink || null,
      htmlLink: ev.htmlLink || null,
    }));

    return NextResponse.json({ events });
  } catch (err) {
    return NextResponse.json({ error: 'Error al obtener eventos' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, start, end, summary, description } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Event ID requerido' }, { status: 400 });
    }

    const args: Record<string, unknown> = {
      calendar_id: 'primary',
      event_id: id,
      timezone: 'Europe/Madrid',
    };
    if (start) args.start_time = start;
    if (end) args.end_time = end;
    if (summary) args.summary = summary;
    if (description !== undefined) args.description = description;

    const result = execMcp(
      JSON.stringify({
        tools: [{
          tool_slug: 'GOOGLECALENDAR_PATCH_EVENT',
          arguments: args,
        }],
      })
    ) as Record<string, unknown>;

    const data = (result as any)?.data?.results?.[0]?.response?.data;

    return NextResponse.json({
      success: true,
      id,
      start,
      end,
      summary,
      description,
      data,
    });
  } catch (err) {
    console.error('PATCH error:', err);
    return NextResponse.json({ error: 'Error al mover el evento' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { title, description, start, end, timeZone } = await request.json();
    if (!title || !start) {
      return NextResponse.json({ error: 'Título y fecha de inicio requeridos' }, { status: 400 });
    }

    const result = execMcp(
      JSON.stringify({
        tools: [{
          tool_slug: 'GOOGLECALENDAR_CREATE_EVENT',
          arguments: {
            summary: title,
            description: description || '',
            start_datetime: start,
            end_datetime: end || new Date(new Date(start).getTime() + 3600000).toISOString(),
            timezone: timeZone || 'Europe/Madrid',
            event_duration_hour: 1,
            calendar_id: 'primary',
          },
        }],
      })
    ) as Record<string, unknown>;

    const data = (result as any)?.data?.results?.[0]?.response?.data;

    return NextResponse.json({
      success: true,
      id: data?.id || 'unknown',
      title,
      htmlLink: data?.htmlLink || null,
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error al crear evento' }, { status: 500 });
  }
}