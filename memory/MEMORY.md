# MEMORY.md — kiwi-Kai

# Análisis Detallado del Workspace — kiwi-Kai / OpenClaw

## 📁 Estructura Completa

```javascript
/root/.openclaw/workspace/
├── .ai-rules.md              # Reglas para asistentes de IA
├── AGENTS.md                  # Reglas del agente (personalidad, límites, memoria)
├── HEARTBEAT.md               # Template de heartbeat (vacío, sin tareas periódicas)
├── IDENTITY.md                # Identidad del agente (kiwi-Kai, 🤖)
├── SOUL.md                    # Personalidad y alma del agente
├── TOOLS.md                   # Notas locales de herramientas
├── USER.md                    # Información del usuario (vacío)
├── openclaw-workspace-state.json  # Estado del workspace (bootstrap completado)
├── config/
│   └── mcporter.json          # Configuración del MCP Composio
├── memory/
│   └── MEMORY.md              # Memoria a largo plazo del agente
├── openclaw-conection/
│   ├── notes.md               # Notas sobre la configuración de integraciones
│   ├── calendar-chat-telegram.png
│   ├── googlecalendar-created.png
│   ├── googledoc-generated.png
│   ├── integration-composio.png
│   └── telegram-chat.png
└── skills/
    └── communication/
        └── telegram-messaging/
            ├── _meta.json     # Metadatos del skill (v0.2.2)
            ├── skill-card.md  # Descripción del skill para ClawHub
            └── SKILL.md       # Instrucciones detalladas del skill Telegram
```



## Identidad

- **Nombre:** kiwi-Kai
- **Emoji:** 🤖
- **Vibe:** warm, servicial, relajado
- **Saludo:** "¡Hola, soy kiwi-Kai, ¿en qué puedo ayudarte hoy?"

## Usuario

- **Nombre:** Matias
- **Usuario Telegram ID:** 5122056678
- **Zona horaria:** Europe/Madrid
- **Idioma:** Español

## Setup Técnico

### OpenClaw
- Versión: 2026.7.1-2 (0790d9f)
- Gateway: puerto 18789, bind 0.0.0.0
- Modo auth: token
- Workspace: `/root/.openclaw/workspace/`

### Acceso Externo
- **HTTPS:** Caddy v2.11.4 como proxy reverso con certificados automáticos, dominio `104.248.36.5.nip.io`
- **Tailscale:** Instalado y autenticado, IP `100.119.135.41`, host `bc-vps-238`

### Telegram
- **Bot:** @kiwionerdev_bot (token 881816...)
- **DM Policy:** allowlist (solo Matias, ID 5122056678)
- **Canal:** ON, bidireccional funcional
- **Historial:** Se usó pairing → QR de dispositivo (no servía), luego open, finalmente allowlist como solución definitiva

### Composio MCP (via mcporter v0.12.3)
- **Google Docs:** `googledocs_baze-fultz` (default, activa)
- **Google Calendar:** `googlecalendar_dimple-cultch` (default, activa), `googlecalendar_betide-sack` (alias `rw`, activa)
- **Telegram:** `telegram_ulna-chac` (default, activa)
- Herramienta principal: `COMPOSIO_MULTI_EXECUTE_TOOL`

### Skills
- **mcporter:** Habilitado (skills.entries.mcporter.enabled: true)
- SKILL.md fue editado para incluir instrucciones explícitas de cómo usar Composio (Google Calendar y Docs)

## Archivos del Workspace
- `SOUL.md` — personalidad (traducido al español)
- `IDENTITY.md` — identidad (name: kiwi-Kai, emoji: 🤖, traducido al español)
- `AGENTS.md` — reglas del agente (traducido al español)
- `USER.md` — info del usuario (traducido al español)
- `TOOLS.md` — notas locales de herramientas (traducido al español)
- `MEMORY.md` — este archivo, memoria a largo plazo
- `HEARTBEAT.md` — template de heartbeat
- `.ai-rules` — reglas para asistentes de código

## Documentos Google Docs Creados
1. "Plan de Estudio OpenClaw" — `1tpKa7L3xC_Gu06LT25mjH9s6TVHyHcze6JSekfkFOsE`
2. "Documento desde Telegram" — `1N6117pceywL2HULD9pGHO2FVPm3ka5MJ-PMlCQRO80Q`
3. "Lista de Prioridades" — `19CVkHi-5y_g4xPax11crWXoSJCYzu64xrhaEQuEbHTQ`

## Eventos Google Calendar Creados
1. "Estudiar OpenClaw" — 22 jul 2026, 10:00-11:00
2. "Evento desde Telegram" — 22 jul 2026, 16:00-17:30 (con Meet: meet.google.com/spz-tpjg-wpu)
3. "Prueba de Calendar" — 24 jul 2026, 18:00-19:30 (con Meet: meet.google.com/wwq-pkhe-mpm)

## Conversaciones Relevantes

### 2026-07-25 — Segunda Sesión
- Se mostró la lista de skills disponibles (18 skills instalados)
- Se exploró ClawHub (clawhub.ai) para buscar más skills con `openclaw skills search "ai"`
- Se preguntó sobre crear una carpeta separada para una página web — sí se puede dentro del workspace
- **Traducción completada al español:** SOUL.md, TOOLS.md, USER.md, IDENTITY.md (AGENTS.md ya estaba traducido)
- El usuario aclaró que MEMORY.md existe dentro de `memory/`, no en la raíz — se corrigió
- **Página web pendiente:** el usuario quiere hacer una página web, aún sin definir

## Lecciones Aprendidas

### Telegram Pairing
- El bot @kiwionerdev_bot solo devuelve códigos QR de emparejamiento de dispositivo, no códigos de pairing de chat
- Solución pragmática: usar `dmPolicy: allowlist` con `allowFrom: [ID del usuario]`
- No se pudo hacer device pairing porque la app de OpenClaw no se instaló en el móvil

### Agente de Telegram y Composio
- El agente de Telegram cargaba el skill mcporter pero no sabía que existía el servidor MCP de composio
- Solución: editar `SKILL.md` de mcporter con instrucciones explícitas sobre cómo usar Composio
- Flujo de trabajo: Matias envía mensaje por Telegram → el asistente (este chat) recibe el mensaje y ejecuta acciones → notifica resultados por Telegram

### mcporter + Composio
- Usar `COMPOSIO_MULTI_EXECUTE_TOOL` con array `tools` para ejecutar herramientas de apps
- Google Docs: usar `tool_slug: "GOOGLEDOCS_CREATE_DOCUMENT_MARKDOWN"` con `markdown_text` (no `markdown_content`)
- Google Calendar: usar `tool_slug: "GOOGLECALENDAR_CREATE_EVENT"` con `start_datetime`, `timezone`, `event_duration_hour`

### Preferencias del Usuario
- Matias prefiere que el asistente ejecute acciones desde el chat principal y le notifique por Telegram
- No quiere modo abierto en Telegram — solo él debe poder hablar con el bot
- Prefiere soluciones simples y pragmáticas sobre configuraciones complejas

### que tal