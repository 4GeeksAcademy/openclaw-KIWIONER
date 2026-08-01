# Copilot Instructions / Reglas de Desarrollo

## 🚨 Normas de Código Obligatorias
1. **Tipado Estricto:** Prohibido el uso de `any` en TypeScript. Todas las interfaces de datos (sesiones, archivos, eventos, métricas) deben estar tipadas en `src/lib/types.ts`.
2. **Fetch Nativo:** Utilizar exclusivamente `fetch` nativo con `async/await` para llamadas de red y rutas API. No instalar SDKs redundantes.
3. **Manejo de Errores:** Toda petición asíncrona en las API Routes de Next.js debe estar envuelta en bloques `try/catch` seguros que devuelvan respuestas HTTP limpias (códigos 2xx, 4xx, 5xx).
4. **Modo Oscuro Nativo:** El diseño debe basarse en la paleta oscura por defecto usando clases utilitarias de Tailwind con soporte para la clase `dark`.
5. **Modularidad:** Mantener componentes pequeños, desacoplados y reutilizables en `src/components/`.