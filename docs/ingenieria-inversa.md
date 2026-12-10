# Ingeniería inversa · Bitly https://bitly.com
## 1. Estructura (pestaña Elementos)

La portada pública de Bitly (`https://bitly.com/`) se apoya en WordPress con el tema `bitly-theme` (`wp-theme-bitly-theme`, `page-id-217`, `home`, `wp-singular`, `page-template-default`) y una estructura compuesta por un banner superior de notificación, `<header class="header">`, `<main id="content" class="site-main">` y `<footer id="footer" class="site footer">`. También incorpora scripts y widgets externos en el DOM, como el menú de accesibilidad de UserWay (`uw-userway_p5`), un iframe oculto de Optimizely y recursos cargados desde `wp-content/uploads/...` y `bitly-theme`.

## 2. Sistema de diseño (pestaña Elementos -> Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | Acento naranja/ámbar en gradientes de marca (`--gradient-brand-20` y `--gradient-brand-60` con `rgba(255, 149, 10, ...)` y `rgba(243, 102, 0, ...)`) y texto base en `--ss-font-color: #4d4d4d` / `body` `rgb(47, 46, 45)` |
| Color de fondo | `rgb(246, 244, 239)` (escala base `--color-primitives-base-*` de `#fffffd` a `#181817`) |
| Tipografía de títulos | `Bitly Display, sans-serif` |
| Tipografía de texto | `Bitly Display, sans-serif` (`--wp--preset--font-size--body: 1.125rem`) |
| Tamaño base del texto | `1.125rem` (`--wp--preset--font-size--body`) |
| Espaciado típico | `0px` en `padding-top/right/bottom/left` del elemento inspeccionado (`body` con `line-height: 1.6` y `overflow-x: clip`), con espaciado delegado a bloques internos |
| Radio de bordes | `4px` (`--ss-border-radius: 4px`) |

## 3. Red (pestaña Network -> Fetch/XHR)

En la portada de Bitly (`https://bitly.com/`), la pestaña **Red** muestra peticiones `GET` de carga de activos (incluyendo archivos de WordPress en `wp-content/uploads/...`, hojas de estilo, scripts y recursos de terceros como Optimizely) junto con múltiples peticiones `POST` hacia `bitly.com` con estado `200`.

* **Peticiones al cargar y endpoints:** se cargan recursos estáticos y de terceros junto a peticiones `POST` dirigidas a `https://bitly.com/` que responden `200`, visibles al filtrar por `XHR`.
* **Formato de datos y cabeceras:** las peticiones `POST` a `https://bitly.com/` incluyen cabeceras como `Origin: https://bitly.com`, `Referer: https://bitly.com/` y `Content-Type: text/plain;charset=UTF-8`, asociadas a envíos ligeros de eventos o telemetría desde el navegador.
* **Comportamiento al filtrar o interactuar:** la página de inicio pública no incluye un buscador en vivo de enlaces que dispare consultas de búsqueda; las peticiones `XHR` aparecen durante la carga y ante interacciones o eventos en la página.

## 4. Estado (pestaña Application)

* **Parámetros en la URL:** al cargar `https://bitly.com/`, la URL raíz no usa parámetros de consulta (`?key=value`) para guardar estado.
* **Cookies, localStorage y sessionStorage:** en cookies para `https://bitly.com` se registran entradas de seguimiento, analítica y consentimiento (`_ga`, `OptanonConsent`, `_fbp`, `li_sugr`, `pid`); en `localStorage` aparecen claves como `Bitly.pageView`, `uw-guid`, `uw-settings-...` y `userway-...`; y en `sessionStorage` se observan claves temporales como `b2` y `uid`.

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Valor inicial | Observación |
| --- | --- | --- |
| Rendimiento | Revisión en DevTools / navegador | Se observan múltiples peticiones `POST` y recursos externos (`wp-content/uploads`, Optimizely) durante la carga |
| Accesibilidad | `#document` sin fallos en raíz + widget UserWay | El documento figura como `Document` (`"Bitly: Short URLs, QR Codes, and More"`) y cuenta con widget de accesibilidad (`uw-userway_p5`) |
| Buenas prácticas | Revisión en DevTools / navegador | Uso de HTTPS y atributos seguros en cookies de `bitly.com`, junto a scripts de terceros |

## 6. Hallazgos

1. **Arquitectura basada en WordPress y tema `bitly-theme`:** el `body` expone clases de WordPress (`home`, `wp-singular`, `page-template-default`, `page-id-217`, `wp-theme-bitly-theme`) y carga recursos desde `wp-content/uploads/...` y `bitly-theme`. *(Captura: `docs/img/01-estructura-dom.png`)*
2. **Tipografía unificada con `Bitly Display`:** tanto en la raíz como en el `body` se emplea `Bitly Display, sans-serif`, con `--ss-font-color: #4d4d4d` y color de texto `rgb(47, 46, 45)`. *(Captura: `docs/img/02-sistema-diseno-fuentes.png`)*
3. **Escala tipográfica en variables de WordPress:** se definen presets como `--wp--preset--font-size--body: 1.125rem`, `--body-large: 1.5rem`, `--body-small: 1rem`, `--caption: 0.875rem`, encabezados `--heading-0` (`5rem`) a `--heading-6` (`1.25rem`) y tamaños en píxeles (`13px` a `42px`). *(Captura: `docs/img/02-sistema-diseno-fuentes.png`)*
4. **Fondo claro y tokens de color con acento naranja/ámbar:** el fondo general usa `rgb(246, 244, 239)` y variables `--color-primitives-base-*` (`#fffffd` a `#181817`), junto a gradientes de marca (`--gradient-brand-*`) con `rgba(255, 149, 10, ...)` y `rgba(243, 102, 0, ...)`. *(Captura: `docs/img/03-sistema-diseno-colores.png`)*
5. **Bordes redondeados sutiles vía variable CSS:** se define `--ss-border-radius: 4px` para aplicar esquinas ligeramente redondeadas a componentes que consumen el token. *(Captura: `docs/img/04-sistema-diseno-borde.png`)*
6. **Padding base en cero y recorte horizontal:** en la vista calculada se registra `padding-top/right/bottom/left: 0px` y `overflow-x: clip` en `body, html` para controlar el desbordamiento horizontal. *(Captura: `docs/img/05-sistema-diseno-padding.png`)*
7. **Volumen de peticiones `POST` junto a carga de recursos externos:** en **Red** se combinan cargas de archivos y CDN (como Optimizely) con múltiples peticiones `POST` hacia `bitly.com` con estado `200`. *(Captura: `docs/img/06-red-peticiones.png`)*
8. **Llamadas `XHR` ligeras hacia `bitly.com`:** al filtrar por `XHR`, destacan peticiones `POST` a `https://bitly.com/` de bajo tamaño con respuesta `200` y cabeceras `Origin` / `Referer` de `https://bitly.com` y `Content-Type: text/plain;charset=UTF-8`. *(Captura: `docs/img/07-red-xhr.png`)*
9. **Estado repartido entre cookies, `localStorage` y `sessionStorage` sin query params:** la URL raíz no usa parámetros de consulta y guarda información en cookies (`_ga`, `OptanonConsent`, `_fbp`, `li_sugr`), `localStorage` (`Bitly.pageView`, `uw-guid`, `userway-...`) y `sessionStorage` (`b2`, `uid`). *(Captura: `docs/img/09-estado-cookies.png`)*
10. **Árbol de accesibilidad en `#document` y widget UserWay integrado:** en **Accesibilidad**, el documento aparece como `Document` (`"Bitly: Short URLs, QR Codes, and More"`) sin problemas reportados en el nivel del documento, acompañado por el widget de accesibilidad de UserWay. *(Captura: `docs/img/12-accesibilidad-document.png`)*

## 7. Tres mejoras que hice en mi versión (H1.3)

1. **Accesibilidad y foco:** se añadió el enlace *Saltar al contenido principal* (`#main-content`), `tabindex="-1"` en `<main>`, corrección del selector `box-sizing` y anuncio accesible (`role="status"`) al copiar.
2. **UX y retroalimentación:** al copiar un enlace se muestra confirmación visual y de estado, y se limpian errores previos al cambiar de vista o escribir en el campo de URL.
3. **Rendimiento y validación:** carga ligera sin scripts de terceros, validación de URL con `http://` o `https://` (máximo 2048 caracteres) y renderizado de la lista solo cuando corresponde.

### Comparativa Lighthouse (`http://localhost:5173/`)

| Categoría | Antes (Base) | Después (H1.3) |
| :--- | :---: | :---: |
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 96 | 96 |
| SEO | 91 | 91 |