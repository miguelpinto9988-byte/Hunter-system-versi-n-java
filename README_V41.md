# Hunter System V41 — Smart Equipment

V41 sustituye la selección por turnos de V38.80 por una selección conjunta de candidatos prefiltrados, sin cuotas obligatorias de peso corporal, mancuernas o gimnasio.

## Integración
- `apk_contents/assets/hunter-smart-equipment-v41.js`: motor de selección conjunta que considera objetivo, volumen semanal, familias, patrones e inventario.
- `apk_contents/assets/hunter-dynamic381.js` y `hunter-bundle3874-10.js`: utilizan V41, con compatibilidad de respaldo V38.80.
- `apk_contents/assets/index.html`: carga V41 antes del bundle del generador.
- `tests/test-v41.js`: pruebas automatizadas.

## Compatibilidad
- Se mantienen la escala RPE 1–10 y el árbitro V39, y la memoria de cargas V40.
- No genera ejercicios nuevos ni omite filtros del catálogo, equipo, nivel o restricciones.
- Aplica V39/V40 exactamente una vez sobre los ejercicios elegidos.
- Las misiones completadas y personalizadas conservan la protección del planificador.
- Es JavaScript sobre WebView, no una migración a Kotlin.

## Validación
- Pruebas V39: 16/16
- Pruebas V40: 24/24
- Pruebas V41: 20/20
- Instalación y funcionamiento completo en Android real: pendientes.
