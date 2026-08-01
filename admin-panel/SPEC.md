# Especificación Técnica (SPEC) - Panel Administrativo

## 📋 Arquitectura de Directorios
admin-panel/
├── CONTEXT.md
├── copilot-instructions.md
├── SPEC.md
├── DESIGN.md
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── globals.css
    │   └── (routes)/
    │       ├── memoria/
    │       ├── telegram/
    │       ├── google-docs/
    │       ├── calendario/
    │       ├── terminal/
    │       ├── archivos/
    │       ├── skills/
    │       └── configuracion/
    ├── components/
    │   ├── Sidebar.tsx
    │   ├── Header.tsx
    │   ├── Card.tsx
    │   └── StatusBadge.tsx
    └── lib/
        ├── api.ts
        └── types.ts

## 🚀 Fases de Implementación Técnica
- **Fase 1 (Fundación):** Configuración de Next.js, TypeScript, TailwindCSS, tipados globales y layout principal con Sidebar colapsable.
- **Fase 2 (Dashboard & Estado):** Creación de la página principal con tarjetas de resumen de conexiones y widgets de rendimiento en tiempo real.
- **Fase 3 (Módulos de Integración):** Desarrollo de las rutas API y vistas para Memoria (`MEMORY.md`), Telegram, Google Docs y Calendar.
- **Fase 4 (Herramientas Avanzadas y Pulido):** Consolidación de la terminal web, explorador de archivos y optimización de la experiencia de usuario (UX).