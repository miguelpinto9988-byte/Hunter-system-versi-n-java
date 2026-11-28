# Hunter System — Integración V39 (parche de fuentes)

El diseño confirmado integra los motores anteriores sin eliminar el catálogo, las rutinas, la escala de esfuerzo o el historial. Este paquete contiene cambios de código para el proyecto **38.80**, no un APK firmada ni una reconstrucción completa de Android Studio.

## Cambios incluidos

- `apk_contents/assets/hunter-unifiedprogress-v39.js`: árbitro central de progresión, evaluación independiente por categoría y ejercicio, escala original 1→+5, 2→+3, 3→+1, 4–7→0, 8→−1, 9→−2, 10→−3 para repeticiones. Se preservan límites por variante y restricciones, sin inventar datos de registros mixtos previos.
- `apk_contents/assets/hunter-unifiedprogress-v39.css`: campos accesibles para registrar valoraciones por categoría y por ejercicio en el cuestionario.
- `apk_contents/assets/hunter-bundle3874-10.js`: la misión dinámica emplea una referencia calculada por el resto de módulos y solo deja a V39 decidir los cambios de repeticiones; las modalidades combinadas pasan por V39 una sola vez.
- `apk_contents/assets/hunter-dynamic381.js`: copia editable del mismo módulo dinámico para sincronizar el código recuperado con el bundle activo.
- `apk_contents/assets/index.html`: carga los dos archivos V39 después de la infraestructura V38.80.

## Reglas que se conservan

1. El esfuerzo general de una sesión con varias categorías no se atribuye automáticamente a todas. Se registran nuevas valoraciones `categoryEfforts39` y `categorySymptoms39` en `afterFeedback3870`.
2. El esfuerzo individual del ejercicio tiene prioridad sobre su categoría; en sesiones antiguas de una sola categoría puede usarse el esfuerzo global.
3. Solo se proponen incrementos cuando existen datos medidos y se ha completado el ejercicio, con límite superior real de variante. La escala en sí no implica crecimiento ilimitado de volumen.
4. No se reescriben rutinas personalizadas o completadas, ni se elimina historial.
5. Las decisiones tienen trazabilidad en `item.progression39` y `day.progression39`.
6. Si el perfil tiene más de una modalidad, el árbitro decide después de combinar los ejercicios (no duplica incrementos por modalidad).

## Aplicación

Los cinco archivos del ZIP se colocan en las rutas indicadas. Requiere empaquetado, alineación y firma de APK para instalación. No equivale a un parche instalable ni ha sido probado en Android físico.
