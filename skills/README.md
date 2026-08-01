# Skills — Workspace

Skills instalados por el usuario. OpenClaw descubre cualquier carpeta que contenga un `SKILL.md`, hasta 6 niveles de profundidad.

## Estructura

```
skills/
├── README.md                    ← este archivo
├── communication/               ← skills de mensajería y notificaciones
│   └── telegram-messaging/      ← Telegram Bot API (ClawHub v0.2.2)
├── cloud/                       ← skills de servicios cloud (futuro)
├── dev/                         ← skills de desarrollo (futuro)
├── productivity/                ← skills de productividad (futuro)
└── custom/                      ← skills propios (futuro)
```

## Skills instalados

| Categoría | Skill | Carpeta | Origen |
|---|---|---|---|
| Communication | Telegram Messaging | `communication/telegram-messaging/` | ClawHub v0.2.2 |

## Convenciones

- **Cada skill en su carpeta** con `SKILD.md` como mínimo
- **Skills de ClawHub** incluyen `_meta.json`, `skill-card.md`, `.clawhub/`
- **Skills custom** solo necesitan `SKILD.md`
- **Agrupación por categoría** para escalar ordenadamente
- El nombre del skill lo define el frontmatter (`name:`), no la ruta de carpeta

## Built-in

Los skills del sistema están en `/usr/lib/node_modules/openclaw/skills/`. No se modifican directamente.