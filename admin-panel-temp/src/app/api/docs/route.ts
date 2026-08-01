import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

const MCPORTER = 'mcporter';
const MCP_CONFIG = '/root/.openclaw/workspace/config/mcporter.json';
const BASE_MULTI_TOOL = 'composio.COMPOSIO_MULTI_EXECUTE_TOOL';

interface DocFile {
  id: string;
  name: string;
  modifiedTime: string;
  webViewLink: string;
  display_url: string;
}

interface DocDetail {
  id: string;
  title: string;
  plainText: string;
  modifiedTime: string;
  url: string;
}

function execMcp(args: string): unknown {
  try {
    const raw = execSync(
      `${MCPORTER} call ${BASE_MULTI_TOOL} --args '${args.replace(/'/g, "'\\''")}' --output json --config ${MCP_CONFIG} 2>&1`,
      { timeout: 15000, encoding: 'utf-8' }
    );
    const parsed = JSON.parse(raw);
    if (parsed.error) throw new Error(parsed.error);
    return parsed;
  } catch (err) {
    console.error('mcporter error:', err);
    throw err;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const docId = searchParams.get('id');

  // Si se pide un documento específico, obtener su contenido
  if (docId) {
    try {
      const result = execMcp(
        JSON.stringify({
          tools: [{
            tool_slug: 'GOOGLEDOCS_GET_DOCUMENT_PLAINTEXT',
            arguments: { document_id: docId },
          }],
        })
      ) as Record<string, unknown>;

      const data = (result as any)?.data?.results?.[0]?.response?.data;

      if (!data) {
        // Fallback: intentar con GET_DOCUMENT_BY_ID
        const result2 = execMcp(
          JSON.stringify({
            tools: [{
              tool_slug: 'GOOGLEDOCS_GET_DOCUMENT_BY_ID',
              arguments: { document_id: docId },
            }],
          })
        ) as Record<string, unknown>;

        const data2 = (result2 as any)?.data?.results?.[0]?.response?.data;

        if (!data2) {
          return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 });
        }

        return NextResponse.json({
          id: docId,
          title: data2.title || 'Sin título',
          plainText: extractTextFromDocModel(data2),
          url: data2.display_url || `https://docs.google.com/document/d/${docId}/edit`,
        });
      }

      return NextResponse.json({
        id: docId,
        title: data.title || 'Sin título',
        plainText: data.plain_text || '',
        url: data.display_url || `https://docs.google.com/document/d/${docId}/edit`,
      });
    } catch (err) {
      return NextResponse.json({ error: 'Error al obtener documento' }, { status: 500 });
    }
  }

  // Listar todos los documentos
  try {
    const result = execMcp(
      JSON.stringify({
        tools: [{
          tool_slug: 'GOOGLEDOCS_SEARCH_DOCUMENTS',
          arguments: { query: '', page_size: 50 },
        }],
      })
    ) as Record<string, unknown>;

    const files: DocFile[] = (result as any)?.data?.results?.[0]?.response?.data?.files ?? [];

    const docs = files.map((f: DocFile) => ({
      id: f.id,
      title: f.name,
      modifiedTime: f.modifiedTime,
      url: f.webViewLink || f.display_url,
    }));

    return NextResponse.json({ docs });
  } catch (err) {
    return NextResponse.json({ error: 'Error al listar documentos' }, { status: 500 });
  }
}

// Extraer texto del modelo completo de documento (fallback)
function extractTextFromDocModel(data: Record<string, unknown>): string {
  try {
    const body = (data as any)?.body?.content ?? [];
    const texts: string[] = [];

    function walk(elements: any[]): void {
      for (const el of elements) {
        if (el?.paragraph?.elements) {
          walk(el.paragraph.elements);
        }
        if (el?.textRun?.content) {
          texts.push(el.textRun.content);
        }
        if (el?.table?.tableRows) {
          for (const row of el.table.tableRows) {
            if (row?.tableCells) {
              for (const cell of row.tableCells) {
                if (cell?.content) walk(cell.content);
              }
            }
          }
        }
      }
    }

    walk(body);
    return texts.join('');
  } catch {
    return '';
  }
}

export async function POST(request: Request) {
  try {
    const { title, content } = await request.json();
    if (!title) {
      return NextResponse.json({ error: 'Título requerido' }, { status: 400 });
    }

    const result = execMcp(
      JSON.stringify({
        tools: [{
          tool_slug: 'GOOGLEDOCS_CREATE_DOCUMENT_MARKDOWN',
          arguments: {
            title,
            markdown_text: content || `# ${title}\n\n`,
          },
        }],
      })
    ) as Record<string, unknown>;

    const data = (result as any)?.data?.results?.[0]?.response?.data;

    return NextResponse.json({
      success: true,
      id: data?.document_id || 'unknown',
      title,
      url: data?.display_url || `https://docs.google.com/document/d/${data?.document_id}/edit`,
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error al crear documento' }, { status: 500 });
  }
}