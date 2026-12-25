# Unir y editar PDF

Une, organiza y edita PDF en el propio dispositivo; los archivos no se envían a ningún servidor.
Todas las versiones usan el mismo código, el de `web/`.

| Carpeta | Qué es | Cómo se genera |
|---|---|---|
| `web/` | La aplicación. Es una web instalable (PWA) para iPhone, Android y Windows. | Sirve la carpeta por HTTPS, o abre `index.html` con doble clic. |
| `escritorio/` | Programa de Windows (Electron). | `npm install && npm run windows`. Necesita NSIS (`makensis`). |
| `movil/` | Apps de Android e iOS (Capacitor). | Necesita Node 24. Android: SDK 37, `npm install && npm run android`. iOS: un Mac con Xcode, `npm install && npm run xcode`. |

## Instalar la web
Dirección: https://mdgutierrezt.github.io/Editor-PDF/

- iPhone o iPad: Safari > Compartir > Añadir a pantalla de inicio.
- Android: Chrome > menú > Instalar aplicación.
- Windows: Edge o Chrome > icono de instalar en la barra de direcciones.

## Firma de Android
`movil/firma/` contiene la clave que firma el `.apk`. Haz una copia segura y no la publiques (ya está en `.gitignore`).
Sin ella no se pueden publicar actualizaciones que se instalen encima de la versión anterior.

## Límites
- «Tapar» y «Cambiar texto» cubren el contenido original, no lo borran: no sirven para censurar datos.
- Al unir, los formularios quedan con sus valores fijos y se pierden los marcadores del PDF.

Usa PDF.js 3.11.174, @cantoo/pdf-lib 2.11.1, SortableJS 1.15.7 y la fuente Inter (OFL).
