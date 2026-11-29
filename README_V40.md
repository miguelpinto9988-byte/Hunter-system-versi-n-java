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

## Estado de JavaScript y APK

La rama `main` contiene el motor JavaScript V39/V40 y las pruebas. Se reconstruyó **fuera del repositorio** una APK Android WebView V40 con el mismo contenido JavaScript:
- Nombre de archivo: `HunterSystem_V40_JavaScript_Instalacion_Paralela.apk`.
- Identificador independiente: `com.huntersystem.p40` (no reemplaza versiones previas ni migra automáticamente sus datos).
- Versión visible en el manifiesto: `40.00`.
- SHA-256: `92aab2a1304245cf52c6b376983c4d399205146488935b282613459616583630`.
- Firma APK v2 RSA SHA-256 verificada con un segundo analizador; 4.264 archivos ZIP íntegros y 399 entradas STORED alineadas.
- Pruebas JavaScript locales: V39 16/16 y V40 24/24.

La APK de aproximadamente 165 MB **no se encuentra alojada en GitHub main**; se entregó en la conversación que realizó el empaquetado. La clave de firma generada para esa APK no sustituye una identidad de firma estable de publicación.

**Pendiente**: comprobar instalación y funcionamiento en un dispositivo Android. La firma diferente impide garantizar actualizaciones sobre aplicaciones existentes con el mismo identificador.

## Rama principal y experimentos Kotlin

`main` sigue siendo el proyecto **JavaScript sobre Android WebView**, no una migración a Kotlin. Las pruebas Kotlin antiguas existen en ramas separadas; no están incluidas en `main` ni en la APK JavaScript V40.
