# Hunter System V41.01 — JavaScript / WebView

Versión de mantenimiento de V41.00. Corrige el fallo de inicialización cuando el perfil todavía es nulo: `inventory()` normaliza el perfil a un objeto vacío y `profilePanel()` utiliza un fallback seguro. Conserva los motores V39, V40 y V41.

## APK reparada

- Archivo: `HunterSystem_V41.01_JavaScript_Reparada.apk`
- Tamaño: 165074471 bytes.
- SHA-256: `663b27555529f681644fd3d7e4a4bbb84f7994472c1ff959869c7a0e3a1a9245`.
- Instalación paralela: `com.huntersystem.p41`.
- Firma: misma identidad permanente que la APK V41.00 entregada previamente. La clave privada no se publica.
- Integridad ZIP verificada; instalación en Android real pendiente de confirmación.
- El binario APK no está alojado en esta rama; se entregó como archivo en la conversación.

## Cambios respecto a V41.00

- `apk_contents/assets/hunter-loadprogress-v40.js`: protección ante perfil nulo; blob idéntico al de la APK reparada (`9879dc2cb2f5b154834d2ced64f3c137043f2a24`).
- Manifiesto de la APK: versión 41.01.

Esta rama conserva el código de la V41 original sin incorporar cambios de catálogo posteriores de main.
