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

## APK JavaScript V41 (entregada fuera de GitHub)

Se ha reconstruido una APK WebView/JavaScript V41 a partir de la APK JavaScript V40, con los cuatro archivos actualizados y el nuevo selector V41:
- Archivo: `HunterSystem_V41_JavaScript_Instalacion_Paralela.apk` (se entrega en la conversación, no se aloja en `main`).
- Identificador: `com.huntersystem.p41` (instalación paralela; no migra datos de versiones anteriores).
- Versión visible del manifiesto: `41.00`.
- SHA-256: `99811500e03ef8e1288cf3d438787a6dcb35221778e4db05168f48ff1642b6d9`.
- Comprobaciones locales: 4.265 entradas ZIP íntegramente verificadas, 399 recursos almacenados alineados a 4 bytes y firma APK v2 comprobada también por un analizador independiente.

**Limitaciones**: No se ha verificado instalación en un dispositivo Android. El navegador de pruebas del entorno impidió acceder a la página local, por lo que tampoco se pudo completar una prueba visual end-to-end. La APK usa una identidad de firma de prueba nueva, no la clave original de versiones anteriores.
