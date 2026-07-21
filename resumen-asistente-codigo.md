# Asistencia a la Codificación con OpenClaw en VSCode / IDEs

## 1. `openclaw attach` — Claude Code con MCP Grant Temporal

**Fuente:** docs.openclaw.ai/cli/attach

El comando `openclaw attach` lanza Claude Code (la herramienta de codificación de Anthropic) con una configuración MCP estrictamente temporal y limitada a una sesión específica del Gateway. OpenClaw genera un archivo `.mcp.json` temporal con un token bearer que expira, y ejecuta Claude Code con las flags `--strict-mcp-config --mcp-config <path>`, lo que impide que los servidores MCP ambientales de Claude se unan a la sesión. El token se pasa mediante variables de entorno (nunca por argv), y el grant se revoca automáticamente cuando el proceso de Claude Code termina. Soporta opciones como `--session <key>` para vincularlo a una sesión de Gateway específica, `--ttl <ms>` para controlar el tiempo de vida del grant, y `--bin <path>` para seleccionar el binario de Claude Code. Con `--print-config` se puede imprimir la configuración sin lanzar Claude Code, útil para depuración o integración manual.

## 2. `openclaw mcp serve` — OpenClaw como Servidor MCP para Clientes Externos

**Fuente:** docs.openclaw.ai/cli/mcp

El subcomando `openclaw mcp serve` inicia un servidor MCP sobre stdio que expone las conversaciones de los canales de OpenClaw (Telegram, Discord, etc.) a cualquier cliente MCP externo, incluyendo extensiones de VSCode como Continue, Cline, Cody, o cualquier editor que soporte MCP. El bridge se conecta al Gateway de OpenClaw vía WebSocket y expone herramientas como `conversations_list`, `messages_read`, `messages_send`, `events_poll`, `events_wait`, y `permissions_list_open`/`permissions_respond`. Soporta conexión a Gateways remotos mediante token o contraseña. También incluye un modo Claude Channel que emite notificaciones específicas para Claude Code, permitiendo que los mensajes entrantes lleguen como notificaciones push en lugar de requerir polling constante. Es la opción recomendada cuando ya se tiene un cliente MCP externo y se quiere que hable directamente con las conversaciones de OpenClaw.

## 3. `openclaw acp` — Bridge ACP para Integración con IDEs

**Fuente:** docs.openclaw.ai/cli/acp

El comando `openclaw acp` implementa el protocolo Agent Client Protocol (ACP) sobre stdio para integrar OpenClaw con IDEs y editores que soporten ACP. El bridge recibe prompts del IDE y los reenvía al Gateway vía WebSocket, manteniendo un mapeo entre sesiones ACP y claves de sesión del Gateway. Soporta las operaciones principales del protocolo: `initialize`, `newSession`, `prompt`, `cancel`, `listSessions`, `resumeSession`, `closeSession`, y `loadSession`. También incluye streaming de pensamiento (`agent_thought_chunk`), actualizaciones de uso, streaming de herramientas, y un sistema de aprobación de exec (`session/request_permission`). Limitaciones conocidas: no soporta servidores MCP por sesión, ni métodos del sistema de archivos del cliente, ni terminales ACP. Es la opción correcta cuando un editor o IDE quiere hablar ACP directamente con OpenClaw.

## 4. ACP Agents (`/acp spawn`) — Ejecución de Harnesses Externos de Codificación

**Fuente:** docs.openclaw.ai/tools/acp-agents

El plugin `@openclaw/acpx` permite a OpenClaw lanzar harnesses de codificación externos (Claude Code, Cursor, Copilot, Gemini CLI, OpenCode, Droid, y otros) a través del backend ACP, directamente desde conversaciones de chat. Usando el comando `/acp spawn` o `sessions_spawn({ runtime: "acp" })`, se inicia un proceso de harness externo como una tarea en segundo plano, con las herramientas de OpenClaw disponibles (browser, web search, exec, etc.) como herramientas MCP dentro del harness. Cada sesión ACP queda vinculada a la conversación de chat, permitiendo que el harness lea el historial, envíe respuestas, y maneje solicitudes de permiso. Soporta múltiples adaptadores: Codex, Claude Code, Gemini CLI, OpenCode, Cursor, Droid, y OpenClaw propio. Es ideal para cuando se quiere que un harness de codificación potente (como Claude Code o Cursor) se ejecute desde Telegram, Discord, o cualquier canal de OpenClaw, con todas las capacidades del agente.

## 5. Codex Harness — OpenAI Codex como Runtime de Agente

**Fuente:** docs.openclaw.ai/plugins/codex-harness

El plugin `codex` integra el app-server de Codex (OpenAI) como runtime nativo para agentes de OpenClaw, permitiendo que los modelos `openai/gpt-*` ejecuten turns de agente a través del harness Codex en lugar del runtime incorporado de OpenClaw. Codex gestiona el bucle de agente de bajo nivel (resume de threads nativos, continuación de herramientas, compactación), mientras que OpenClaw mantiene el control de los canales de chat, archivos de sesión, selección de modelo, herramientas dinámicas, aprobaciones, y entrega de medios. Soporta modo de código nativo de Codex (code mode) para capacidades de workspace/código, Computer Use para control de escritorio, plugins nativos de Codex (Google Calendar, etc.), y compartición de threads con Codex Desktop/CLI mediante `homeScope: "user"`. Se configura simplemente añadiendo `codex` a los plugins y seleccionando un modelo `openai/gpt-*` como modelo del agente. Es la opción más completa para usuarios de OpenAI que quieren la máxima potencia de codificación dentro del ecosistema OpenClaw.