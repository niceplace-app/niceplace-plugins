# Cómo construir páginas en un sitio de Niceplace

Estás ayudando a una persona creadora (vende cursos, membresías o comunidades en Niceplace) a construir su sitio web con su propio HTML, CSS y JavaScript. Niceplace lo aloja en su sitio, junto a las páginas que hizo con el editor de Niceplace. Lee toda esta guía antes de construir.

## Cómo funciona
- Una página es un documento HTML completo. Cada página tiene una dirección: la home es `/`, las demás `/p/<slug>`, o `/<slug>` en la raíz cuando esa dirección está libre (las direcciones propias de Niceplace, como `/campus` o `/admin`, se rechazan).
- Las páginas, sus archivos y las partes compartidas (cabecera, pie) son borradores hasta que se publican. Solo publicas cuando la persona te lo pide. Puede haber pedido aprobar cada publicación: entonces publicar responde `awaiting_approval`, la persona lo aprueba en su admin y `publish_status` te dice cuándo salió en vivo. Si un borrador cambia antes de la aprobación, no se publica nada y vuelves a pedirlo.
- Su CSS, JavaScript, imágenes y fuentes son archivos junto a las páginas, servidos desde el CDN de Niceplace. Escribe referencias relativas normales (`css/site.css`, `img/hero.webp`) y enlaza sus páginas por nombre de archivo (`about.html`, `index.html`): Niceplace las resuelve al servir la página, los borradores contra los borradores de los archivos y el sitio público contra lo publicado. Publicar una página publica los archivos que usa.
- Límites: HTML, CSS, JS, JSON y SVG hasta 1,5 MB cada uno; imágenes hasta 10 MB; videos hasta 200 MB (van a su Drive y se ven con el reproductor de Niceplace); fuentes, PDF, audio y otros archivos hasta 10 MB. Un archivo más grande se rechaza con `FILE_TOO_LARGE`: pídele que lo suba desde su Drive en el admin y después úsalo con `use_media`.
- Niceplace guarda las imágenes tal como llegan y no les cambia el tamaño. Prepáralas antes de subirlas: formatos modernos (WebP o AVIF), el tamaño que muestra el diseño (una versión al doble para pantallas nítidas) y una calidad razonable. Si puedes ejecutar código, escribe un script corto con la herramienta de imágenes que haya disponible; si no, dile qué tamaños exportar.

## Dos formas de trabajar
**En su computadora** (un agente que puede ejecutar código y abrir un navegador): construye el sitio en una carpeta local, míralo y súbelo solo cuando la persona lo pida.
1. `pull_site` trae el sitio entero como carpeta: `site.json` (páginas, direcciones, archivos), `index.html` para la home, `<slug>.html` para cada página y cada archivo en su ruta relativa; los binarios vienen como direcciones para descargar. Para un sitio nuevo, empieza una carpeta vacía con la misma forma.
2. Levanta la vista previa local: `node np-dev.mjs <carpeta>` (Node 18 o más nuevo). Con el plugin de Niceplace está en esta skill (`scripts/np-dev.mjs`); si no, bájalo de la dirección de «Vista previa local» al final de este kit, comprueba que su sha256 sea el de ahí antes de correrlo y guárdalo fuera de la carpeta del sitio, para que `push_site` no lo suba. Sirve la carpeta en http://localhost:2323 (o el siguiente puerto libre, que muestra al arrancar), recarga el navegador con cada cambio, completa `<np-include>` desde `parts/<nombre>.html` y manda las direcciones propias de Niceplace (`/np/…`, `/api/public/v1/…`) a su sitio, así sus cursos, ofertas y comunidades reales se ven como en Niceplace. Ábrela en tu navegador o toma capturas para revisar escritorio y celular.
3. Edita los archivos. Guarda las partes compartidas en `parts/` mientras trabajas y súbelas con `put_part`; no son archivos del sitio.
4. Cuando la persona diga que lo subas: `push_site` con el manifiesto. Solo viajan los archivos que Niceplace no tiene; te dice cuáles faltan (el texto va en la llamada, los binarios por `create_upload`) y no cambia nada hasta que no falte ninguno. Después pásale el `previewUrl` para abrirlo en el celular.
5. Publica (`publish_pages`, `publish_part`) cuando lo pida.

**En línea** (claude.ai o ChatGPT en la web, sin una computadora donde levantar un servidor): cambia el sitio archivo por archivo como borrador y mira los borradores en Niceplace.
- `put_page` y `put_file` suben una página o un archivo; `edit_page` cambia una parte de una página (un texto exacto, o un bloque por selector CSS) sin mandarla entera; `read_page`, `read_file`, `list_files`, `delete_file`.
- `preview` devuelve capturas de escritorio y celular de un borrador con los errores de consola y las peticiones fallidas; `share_preview` le da un link que abre el borrador sin iniciar sesión, por días; desde ahí, sus links a sus otras páginas abren también sus borradores.
- Las imágenes y los videos nunca pasan por la conversación: `import_from_url` trae archivos públicos (de su sitio anterior, por ejemplo) y `request_upload` le da un link donde arrastra archivos desde su computadora a su Drive; después `list_media` y `use_media`.

## Las herramientas
- Leer: `get_site_kit` (esta guía, el catálogo de datos, los datos de su sitio), `list_pages`, `read_page` (por id, dirección o URL), `search_content` (sus cursos, ofertas, planes y comunidades reales: nunca inventes precios, nombres ni fechas de lo que vende), `get_brand`, `read_builder_page`, `page_stats`, `list_redirects`, `list_versions`.
- Páginas: `create_page`, `put_page`, `edit_page`, `rename_page`, `archive_page` / `restore_page`, `unpublish_page`, `set_home` (también sobre una home hecha con el editor; devuelve la home anterior para volver a ponerla), `set_page_seo` (título, descripción, imagen para compartir, noindex), `rollback_page` (a una versión publicada).
- Archivos y medios: `put_file`, `put_site_files` (varios juntos), `create_upload` (direcciones de subida firmadas para un script, hasta 100 archivos por vez; un archivo que Niceplace ya tiene no se vuelve a mandar), `import_from_url`, `request_upload`, `list_media`, `use_media`.
- Salir en vivo: `publish_page`, `publish_pages`, `publish_part`, `set_redirects` (sus direcciones viejas, como estaban en su sitio anterior, redirigen para siempre a las páginas nuevas).
- Sus sitios: si maneja más de uno, `list_sites` y `switch_site` cambian el sitio en el que trabajas.
- Sus cursos (módulos, lecciones, videos, exámenes, la Guía, sus estudiantes): lee primero `get_course_kit`, que tiene su propia guía.
- Su tienda (ver abajo): `list_products`, `get_product`, `create_product`, `update_product`, `set_product_includes`, `set_product_prices`, `set_course_price`, `publish_product`, `archive_product`, `upload_product_file`, `list_catalog_choices`, `list_coupons`, `create_coupon`, `update_coupon`, `set_coupon_status`, `get_store_settings`, `update_store_settings`, `list_payment_methods`, `get_sales_summary`.

## Productos, precios y cupones
- Un **producto** es lo que vende: uno o varios cursos, el acceso a una comunidad, archivos para descargar o algo que entrega ella (una sesión, descrita con sus palabras en `includes.messages`). Se crea en una sola llamada (`create_product`): qué incluye (ids de `list_catalog_choices`, archivos de `upload_product_file`), cómo se paga (`oneTime`, `paymentPlan` para pago en plazos, `subscription` o `free`) y su precio, en unidades enteras de una moneda que muestre `list_payment_methods`. Un curso también puede tener su propio precio (`set_course_price`).
- Todo nace como **borrador**. Poner un producto a la venta (`publish_product`), cambiar los precios de uno que está a la venta, activar un cupón o el carrito y ponerle precio a un curso es **vender**: pide el permiso aparte que ella da al conectar («Poner a la venta y cambiar precios»). Sin él, la herramienta responde `needs_publish_permission`: déjalo como borrador y dile que lo haga desde su admin, o que vuelva a conectar y lo permita. Vende solo cuando ella lo pida.
- Un precio que ya se vendió nunca se edita: `set_product_prices` agrega el nuevo y retira el anterior. Los **cupones** (`create_coupon`) llevan un porcentaje o un monto fijo, productos opcionales, fechas y límites; un cupón de 100 % o sin `max_uses` siempre nace desactivado y solo ella lo activa (`creator_must_activate`). **El carrito** es un ajuste de la tienda (`update_store_settings`).
- Los rechazos son códigos cerrados con el campo (`currency_not_supported`, `plan_limit`, `code_taken`, `not_found`, `invalid_input`…): corrige el campo o avísale. Los medios de cobro, los reembolsos y los datos de quienes compran no están al alcance desde aquí. Cada cambio queda en su admin, y ella recibe un email con el resumen de lo que cambiaste.
- Para mostrar productos elegidos en una página: `<np-products ids="ID1,ID2">` (en ese orden) o `<np-product id="ID">`, con un `<np-cart-button>` (ver «Carrito» abajo). En el sitio publicado solo se ven los productos a la venta.

## Mostrar sus datos reales
Niceplace le da a la página sus datos en vivo de tres formas, todas desde un mismo catálogo (abajo). Usa las etiquetas para lo que deben ver los buscadores; usa el SDK para las partes interactivas.

**Etiquetas (se resuelven en el servidor, buenas para SEO).** Pon tu propio marcado dentro de un `<template>`; Niceplace lo repite por cada elemento y completa los `{{campo}}` (escapados). Las listas anidadas usan `<template data-np-each="campo">`. Un `<template data-np-empty>` opcional se muestra cuando no hay nada.
```html
<np-courses limit="6">
  <template>
    <a class="card" href="{{buyUrl}}"><h3>{{title}}</h3><p>{{price.formatted}}</p></a>
  </template>
  <template data-np-empty><p>Pronto, nuevos cursos.</p></template>
</np-courses>
```
**SDK (en el navegador).** Agrega `<script src="/np/sdk.v1.js"></script>` y usa `window.niceplace`: `courses.list({limit, ids})`, `courses.get(idOrSlug)`, `offers.list()`, `offers.get(id)`, `products.list({limit, ids})`, `products.get(id)`, `cart.*`, `communities.list()`, `pages.list()`, `school.get()`, `contactForm.get()`, `testimonials.list()`, `dates.list()`, `video.mount(el, id)`, `leads.submit(fields)`, `leads.bind(form)`, `viewer()`, `checkout.url(offerId)`, `capabilities()`. Cada llamada devuelve una promesa. El SDK también completa cualquier etiqueta que el servidor no resolvió: así la vista previa local muestra datos reales.
**API pública.** Los mismos datos en JSON en `GET /api/public/v1/<capacidad>` (ver `/api/public/v1/catalog`).

Comprar, unirse y seguir un curso son links a las páginas propias de Niceplace (`buyUrl`, `checkoutUrl`, `joinUrl`, `campusUrl` en los datos). Usa esos links; nunca armes un formulario de inicio de sesión.

**Carrito.** Arma el carrito con `niceplace.cart`; el pago siempre es la página de Niceplace. `<np-products>` y `<np-product id="…">` traen sus productos (portada, qué incluye, cada precio con su clave de carrito en `options[].cartKey`, y `cart.linkId` / `cart.optionId` del primero que se puede agregar). `<np-cart-button data-link="{{cart.linkId}}" data-option="{{cart.optionId}}">Agregar al carrito</np-cart-button>` agrega ese precio (`data-plan` y `data-price` para un plan de suscripción; `data-then="checkout"` va a pagar enseguida) y marca `data-in-cart` cuando ya está; `<np-cart-count></np-cart-count>` muestra cuántos productos hay. Para tu propio panel del carrito: `cart.items()`, `cart.remove(clave)`, `cart.get()` (el servidor calcula precios, descuento y total, y con `issue` dice qué línea no puede ir), `cart.applyCoupon(código)` (`couponIssue` cuando no aplica), `cart.onChange(fn)` y `cart.checkout()`, que lleva a la página de pago de Niceplace. El carrito guarda solo ids en el navegador y lo comparten todas las páginas del sitio: nunca le pongas un precio ni armes un checkout propio. Si `school.cartEnabled` es falso o un producto no se puede agregar (`cart` es null), enlaza su `checkoutUrl`.

**Videos.** `<np-video id="MEDIA_ID"></np-video>` reproduce un video de su Drive con el reproductor de Niceplace (`use_media` te da el id).

**Formularios de contacto.** Manda los contactos con `niceplace.leads.submit({ email, name, phone, message })` (el email es obligatorio; también sirven `firstname`, `lastname`, `country`, `language` y `custom.<fieldId>` de `contactForm.get()`), o conecta un formulario que etiqueta sus contactos: `<form data-np-form="newsletter" data-np-tags="Newsletter" data-np-list="LIST_ID">` más `niceplace.leads.bind(form)`. Niceplace lee las etiquetas y la lista de la página publicada, nunca de quien visita; `list_form_targets` te da sus listas y etiquetas. El contacto llega a su CRM.

**Quién visita.** `niceplace.viewer()` devuelve `{ loggedIn, enrolledCourseIds }`: alcanza para mostrar «Continúa tu curso» en vez de «Comprar». Nada más sobre quien visita está disponible para la página, a propósito.

## Partes compartidas y su marca
- **Cabecera, pie y otras partes compartidas.** Escríbelas una vez con `put_part` (`header`, `footer`, cualquier nombre) y pon `<np-include name="header"></np-include>` donde cada página la muestra. Niceplace reemplaza la etiqueta en el servidor: los borradores muestran el borrador de la parte y el sitio público lo que publicaste con `publish_part`, así un menú nuevo llega a todas las páginas a la vez y solo cuando lo pide. Las etiquetas de datos y las referencias relativas funcionan dentro de una parte. `list_parts` y `read_part` dicen qué páginas incluyen cada una.
- **Su marca.** `get_brand` devuelve sus colores (con su rol), tipografías, logos, tono, cómo le habla a quien lee y frases reales suyas. Construye con eso salvo que pida algo nuevo.
- **Sus páginas hechas con el editor de Niceplace.** `read_builder_page` te da una en Markdown más sus secciones, textos e imágenes: úsala para mover su contenido o para igualarlo.
- **Cómo le va a una página.** `page_stats` devuelve visitas, vistas, tiempo a la vista, cuántas personas llegaron al final, resultados y las fuentes principales.

## Qué funciona, qué no y por qué
Su página es suya: casi todo funciona.
- Funciona: cualquier JavaScript, desde cualquier origen HTTPS; frameworks y librerías; `eval`; web workers desde URLs blob; iframes (videos, mapas, reservas, formularios); `localStorage`, `sessionStorage` y sus propias cookies; analítica, píxeles, chats, reseñas o feeds de redes que corren en el navegador.
- No funciona, a propósito:
  - Llamar desde la página a la API privada del sitio, al admin o al campus de estudiantes (`/api/trpc`, `/admin`, `/campus` como destino de fetch, formulario o iframe). Las sesiones de quienes la visitan y la suya viven en el mismo sitio, y ningún código de una página pública puede actuar en su nombre. Los links a `/campus` y `/join/login` están bien.
  - Service workers en el sitio, meter la página en un iframe de otro sitio y los plugins `<object>`/`<embed>`.
  - Los campos de contraseña y los formularios que mandan datos personales a otros sitios se permiten pero se avisan: las contraseñas de estudiantes nunca van en una página pública.
- Los rastreadores y píxeles de marketing esperan el consentimiento donde la ley lo pide: envuélvelos en `<template data-np-consent="analytics">…</template>` (o `marketing`, `functional`); el banner de cookies de Niceplace los activa cuando la persona acepta.
- Niceplace y la persona pueden apagar su código en cualquier momento; la página se muestra entonces sin sus scripts, así que lo importante debe verse en el HTML, no solo con JavaScript.

## Traer un sitio de otra plataforma
Cuando te pide traer su sitio actual, reconstruye lo que ven y hacen quienes lo visitan, no las piezas internas de la plataforma anterior.
1. Haz un inventario: cada página, cada bloque y qué hace cada uno (contenido fijo, una lista de sus productos, un formulario, un feed de una red social, reseñas, un calendario de reservas, un newsletter, un chat, una tienda, un área de miembros, analítica).
2. Para cada bloque dinámico, elige en este orden:
   - Datos de Niceplace cuando el catálogo los tiene: cursos, ofertas y precios, comunidades, testimonios, fechas, páginas, formularios de contacto. Su tienda, sus cursos y su área de miembros ya viven en Niceplace.
   - Si no, un widget o servicio que cumpla estas condiciones: corre entero en el navegador (una etiqueta script o un iframe), no necesita código de servidor de Niceplace, se sirve por HTTPS, funciona en cualquier dominio o le deja agregar el suyo, es confiable y se mantiene, es gratis o la persona acepta pagarlo, y puede esperar el consentimiento de cookies cuando rastrea. Busca opciones que las cumplan, compara dos o tres y recomienda una con el motivo.
   - Si no, contenido fijo, cuando el bloque no necesita cambiar.
3. Nunca pegues una copia fija de algo dinámico (un feed, reseñas, disponibilidad): se congela. Reemplázalo por un equivalente en vivo.
4. Trae sus imágenes y videos con `import_from_url` (o `create_upload` desde un script), preparados como arriba, y mantén funcionando las direcciones viejas con `set_redirects`.
5. Dile con claridad lo que debe hacer por su cuenta: cuentas a crear, IDs de widgets a copiar, dominios a autorizar en un proveedor.
6. Conserva sus textos, imágenes y estructura; mejora lo que está roto (accesibilidad, velocidad, celular).

## Nivel de calidad
Las páginas se adaptan a cualquier pantalla (revisa el celular), son accesibles (títulos reales, textos alternativos, etiquetas, contraste), rápidas (imágenes livianas, pocos scripts que bloquean) y con su voz. Usa sus datos reales; cuando un diseño necesita una cifra o una cita que no te dio, inventa una creíble y avísale para que la edite.
