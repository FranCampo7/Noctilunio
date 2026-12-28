# NOCTILUNIO — Sitio Oficial

Sitio oficial de la banda **Noctilunio** (Córdoba, Argentina): **[noctilunio.musica.ar](https://noctilunio.musica.ar/)**

Proyecto freelance. Sitio estático en HTML, CSS y JavaScript, sin frameworks ni build, pensado para tener costo de mantenimiento mínimo.

## Funcionalidades

- **SPA con navegación por hash:** una sola página, con historial del navegador y secciones que se muestran sin recargar.
- **Galerías de fotos:** 10 álbumes en WebP, con visor a pantalla completa.
- **Fanzine:** visor página por página que dibuja cada PDF en un `<canvas>` con PDF.js, cargado solo cuando se abre.
- **Merch con carrito:** varios productos, talles y cantidades, guardado en el navegador. El pedido le llega a la banda por mail con EmailJS.
- **Contacto:** formulario con validación, enviado con Web3Forms.
- **Reproductor de audio** fijo, que sigue sonando al cambiar de sección.
- **Página 404 propia**, `sitemap.xml` y `robots.txt`.

## Decisiones técnicas

- **Datos editables en un solo lugar:** precios, alias, redes y avisos están en el objeto `CONFIG`, al principio de `js/main.js`. El HTML los toma con atributos `data-*`, así que cambiar un precio es editar una línea.
- **Errores dentro del formulario:** se muestran todos juntos, con `aria-invalid`, `aria-describedby` y foco en el primer campo con error.
- **Caché:** CSS, JS, audio y fanzine se guardan 30 días en el navegador (`_headers`). El CSS y el JS llevan versión en la URL (`?v=`) para que los cambios se vean enseguida.
- **Seguridad:** cabeceras HTTP en `_headers` y EmailJS con versión fija e `integrity` (SRI).

## Tecnologías

HTML5 · CSS3 · JavaScript · PDF.js · EmailJS · Web3Forms · Cloudflare Workers

## Estructura

```
├── index.html           SPA principal
├── 404.html             Página de "no encontrado"
├── css/main.css         Todo el CSS (variables, secciones, responsive)
├── js/main.js           Todo el JS (CONFIG, navegación, galerías, merch, fanzine, formularios)
├── fotos-fondo/         Fondos del sitio
├── fotos-shows/         Una carpeta por álbum: portada.webp + 1.webp, 2.webp...
├── fanzine/             portada.webp + un PDF por página (1.pdf ... 16.pdf)
├── remeras/, totebags/  Fotos del merch
├── plantillas-email/    Copia de la plantilla del mail de pedido
├── assets/integrantes/  Fotos de la banda
├── _headers             Caché y cabeceras de seguridad
├── wrangler.jsonc       Configuración de Cloudflare (publicación y página 404)
├── .assetsignore        Archivos del repo que no se publican en el sitio
└── portfolio.json       Datos que lee el portafolio de Nova Codding
```

## Cómo correrlo

No hay nada que instalar ni compilar. Alcanza con cualquier servidor estático:

```bash
python -m http.server 5510
```

Después, abrir `http://localhost:5510`.

## Publicación

Cada push a `main` publica el sitio solo, en Cloudflare Workers. No hay paso de build.

## Mantenimiento

| Para... | Dónde |
|---|---|
| Cambiar precios, alias, redes o avisos | `CONFIG`, en `js/main.js` |
| Cambiar el color de acento | `--color-accent`, en `css/main.css` (y en `404.html`) |
| Agregar un producto | Copiar un `.product-card` de `index.html` y ajustar `data-producto` y `data-categoria` en su botón |
| Agregar un video | Copiar un `.video-card` y cambiar el ID de YouTube en la imagen y en el link |
| Agregar fotos a un álbum | Sumar los `.webp` numerados y actualizar la cantidad en `abrirGaleria(...)` |
| Agregar páginas al fanzine | Sumar los PDF y actualizar `FANZINE_TOTAL`, en `js/main.js` |
| Cambiar el fanzine por otro | Usar una carpeta con otro nombre: los PDF quedan 30 días en caché |

Si cambia `main.css` o `main.js`, hay que subir el número de `?v=` en `index.html`.

---

Desarrollado por **Francisco Campodónico** · [GitHub](https://github.com/FranCampo7) · [Nova Codding](https://novacodding.netlify.app/)
