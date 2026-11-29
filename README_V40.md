# Hunter System V40 — V39 + progresión por cargas

Esta versión integra el árbitro V39 con inventario de mancuernas, memoria de cargas confirmadas, progresión por ejercicio y escalones diferenciados por máquina.

## Contenido

- `hunter-unifiedprogress-v39.js`: escala RPE 1–10 y categorías independientes.
- `hunter-loadprogress-v40.js`: inventario en kg por mancuerna, memoria por ejercicio, candidatos a siguiente escalón y confirmación de cargas en el cuestionario.
- `hunter-bundle3874-10.js`: el generador dinámico llama una sola vez al árbitro V39, que V40 amplía.
- `index.html`: carga ambos motores y estilos.
- `tests/`: pruebas Node de ambos módulos.

## Gestión responsable de datos

- Peso disponible en el perfil no implica que haya sido utilizado.
- Primera vez por ejercicio: confirmar peso utilizado. Posteriormente se recuerda para no introducirlo en cada serie.
- Carga superior disponible: escalón pendiente de confirmación; no se aplica sin validar que fue utilizado.
- `kg:0` heredado se interpreta como desconocido y no como medición.
- No se mezclan cargas de distintas máquinas ni peso por mancuerna con peso total.
- Las sesiones terminadas no se sobrescriben.

## Estado

Código fuente integrado y tests unitarios. **No es una APK compilada**. Quedan pendientes pruebas de instalación real, interfaz completa y firma APK.
