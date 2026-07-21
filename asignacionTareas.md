## Tareas de Investigación
Las tareas de investigación implican recopilar y resumir información, a menudo de la web. Para asignar una tarea de investigación, usa este patrón de instrucción:

"Busca [tema], encuentra [N] fuentes, resume cada una en [longitud], y guarda en workspace/[nombre del archivo].md"

Ejemplo:

"Encuentra 3 artículos actuales sobre ataques de inyección de prompts en LLM y escribe un resumen de un párrafo de cada uno. Guarda los resultados en workspace/prompt-injection-notes.md"

Nota: La búsqueda web debe estar habilitada para datos en vivo. Sin ella, OpenClaw se basa en sus datos de entrenamiento, que pueden no estar actualizados.

## Tareas de Redacción
Las tareas de redacción no requieren herramientas adicionales ya que el modelo de lenguaje de OpenClaw maneja la escritura de forma nativa. Usa este patrón:

"Escribe un [tipo] sobre [tema] en [tono/estilo], aproximadamente [longitud], y guarda en workspace/[nombre del archivo].md"

Ejemplo:

"Escribe un correo profesional explicando un retraso de 2 días en la entrega del proyecto. Manténlo conciso y apologético. Guarda en workspace/delay-email.md"

Los borradores se basan en los datos de entrenamiento del modelo. Para contenido más actual o específico, combina la redacción con una tarea de investigación.

## Tareas de Trabajo con Archivos
El trabajo con archivos implica leer, extraer o transformar archivos dentro del espacio de trabajo. Usa este patrón:

"Lee [archivo], luego [acción] y guarda el resultado en [archivo de salida]"

Ejemplo:

"Lee workspace/research-notes.md y crea un resumen en viñetas de los hallazgos clave. Guarda en workspace/research-summary.md"

Por defecto, OpenClaw solo puede acceder a archivos dentro de su espacio de trabajo. Acceder a archivos externos requiere configuración adicional de herramientas.

## Combinando Tareas para Mayor Eficiencia
Puedes encadenar múltiples tipos de tareas en una sola instrucción para optimizar los flujos de trabajo.

Ejemplo:

"Busca las últimas noticias sobre los nuevos modelos de OpenAI, resume los puntos clave en 5 viñetas, luego redacta un mensaje para Slack compartiendo esos aspectos destacados con mi equipo. Guarda ambos en workspace/openai-news/"

Esta instrucción combina investigación, resumen y redacción de manera fluida.

## Mejores Prácticas
Sé específico: Instrucciones claras y detalladas producen mejores resultados.
Nombra los archivos de salida: Siempre especifica dónde guardar los resultados para mantener tu espacio de trabajo organizado.
Verifica los resultados: Revisa los archivos del espacio de trabajo tras completar la tarea para asegurar precisión.
Entiende las limitaciones: Conoce cuándo se necesitan habilidades o herramientas adicionales para tareas avanzadas.


## Comandos Útiles
Verifica tus integraciones actuales y su estado:

bash
openclaw status
Ejecuta una auditoría de seguridad para encontrar credenciales expuestas o configuraciones incorrectas:

bash
openclaw security audit
Resumen
Trata el workspace como un área pública accesible por el agente.
Almacena credenciales solo en variables de entorno, .env o openclaw.json.
Rota los tokens inmediatamente si sospechas exposición.
Audita regularmente tu configuración para mantener la seguridad.
Siguiendo estas prácticas, minimizas el riesgo de fuga de credenciales y mantienes tu entorno OpenClaw seguro.