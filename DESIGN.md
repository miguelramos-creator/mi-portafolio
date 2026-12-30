# DESIGN.md — Sistema de diseño del portafolio

> Fuente de verdad visual. builder, helper y Codex la siguen. Las reglas técnicas (accesibilidad, rendimiento) están en `.claude/skills/web-tecnico/SKILL.md`.
> Referencias: **Juxto** (juxtostudio.com), **Carter** (carterkillin.com), **Marco** (m-melchor.github.io/preview), **Berlanga** (gerardoberlanga.com).
> Todo se construye con **nuestro propio código y nuestro contenido**. De las referencias se toman ideas de estructura y comportamiento, nunca textos, imágenes ni código.
> Las medidas en px de las capturas se dividieron entre ~2 (pantallas retina) para pasarlas a px CSS.

## 1. Concepto
Portafolio de ingeniería/investigación **minimalista y oscuro por defecto** (Juxto), con **toques de color lúdicos** solo en las carpetas del inicio (Carter) y **páginas de proyecto editoriales** con títulos serif grandes (Marco).
- Pocas opciones a la vez: el visitante elige a dónde ir (Carter).
- Texto corto y condensado (Juxto).
- Movimiento suave, nunca molesto; todo funciona sin animaciones.

## 2. Colores
Base: Juxto. Toques de color: Carter. **Oscuro por defecto** para todos los visitantes (no depende del sistema); el botón permite cambiar a claro y se recuerda la elección en sus siguientes visitas.

| Token | Oscuro | Claro | Uso | Origen |
|---|---|---|---|---|
| `--color-bg` | `#121212` | `#EEEEEE` | Fondo | Juxto |
| `--color-text` | `#EEEEEE` | `#121212` | Texto principal | Juxto |
| `--color-muted` | `#8A8A8A` | `#5C5C5C` | Fechas, lugares, pies de foto | Juxto (`#808080`/`#909090`, ajustado para contraste ≥ 4.5:1) |
| `--color-surface` | `#1E1E1E` | `#FFFFFF` | Tarjetas, bandas | Juxto / Marco |
| `--color-field` | `#262626` | `#FFFFFF` | Campos del formulario | Juxto contacto |
| `--color-border` | `#2A2A2A` | `#D6D6D6` | Divisores | Juxto (`#282828`) / Marco (`#DADADD`) |
| `--color-accent` | `#F2A7C5` | `#F2A7C5` | Botón de tema, círculo, detalles | Juxto |
| `--color-on-accent` | `#121212` | `#121212` | Texto sobre rosa | — |
| `--color-accent-deep` | `#D9578F` (5.1:1 sobre #121212) | `#C2185B` (5:1 sobre #EEEEEE) | Link de la página actual en el menú (distinto del hover) | Pedido del usuario |
| `--focus` | `#F2A7C5` | `#C2185B` | Borde de foco al navegar con teclado (contraste ≥3:1) | Revisión de accesibilidad |

**Colores de las carpetas** (Carter, solo en el inicio y como etiqueta de cada sección):

| Sección | Color | Origen |
|---|---|---|
| About | `#49A5D9` azul | Carter |
| Projects | `#FFF250` amarillo | Carter |
| Experience | `#EA3598` rosa fuerte | Carter |
| Leadership | `#4FC46E` verde (antes gris `#A4A4A4`, cambiado 2026-12-21) | Carter |
| Contact | `#F2A7C5` rosa claro | Juxto (acento) |

Reglas:
- El rosa y el amarillo nunca se usan como color de **texto** sobre fondo claro (no hay contraste suficiente): solo como relleno, con contorno o texto `#121212` encima.
- Las carpetas llevan contorno de 1.5 px en `--color-text` para verse bien en ambos temas (Carter usa contorno oscuro).

## 3. Tipografía (Google Fonts, autoalojadas) — 2 familias
Solo **2 familias** (regla de `web-tecnico`): Bodoni Moda + DM Sans. Se comparó tu nombre en Inter Tight 800 vs DM Sans 800/900 y se eligió **DM Sans 800**: misma familia que usa Juxto, una fuente menos que cargar.

| Uso | Fuente | Peso | Estilo | Origen |
|---|---|---|---|---|
| Tu nombre / logo | **DM Sans** | 800 | minúsculas, tracking `-0.05em` | Logo de Juxto (Helvetica Neue Bold, de pago → DM Sans 800 apretada) |
| Títulos de página y de sección | **Bodoni Moda** | **700** (negrita: se lee mejor en modo claro; probado en vista previa) | sentence case | Marco |
| Cuerpo, menú, botones, formularios | **DM Sans** | 400 / 500 / 700 | — | Juxto (la usa en su sitio) |
| Etiquetas pequeñas (fechas, "Explore", "VIEW") | DM Sans | 500 | MAYÚSCULAS, tracking `0.08em` | Juxto |

Escala (móvil → escritorio, con `clamp()`):

| Nivel | Móvil | Escritorio | Peso | Interlineado | Fuente |
|---|---|---|---|---|---|
| Nombre (hero) | 56px | 160px | 800 | 0.9 | DM Sans |
| Título de página (h1) | 44px | 96px | 700 | 1.0 | Bodoni Moda |
| Título de sección (h2) | 32px | 56px | 700 | 1.1 | Bodoni Moda |
| Subtítulo / intro | 20px | 24px | 400 | 1.6 | DM Sans |
| h3 (puesto, proyecto) | 20px | 22px | 700 | 1.3 | DM Sans |
| Cuerpo | 16px | 18px | 400 | 1.65 | DM Sans |
| Pequeño / etiqueta | 13px | 14px | 500 | 1.4 | DM Sans |
| Número de métrica | 48px | 64px | 700 | 1.0 | Bodoni Moda |

## 4. Espaciado y layout
- Escala: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128` px (tokens `--space-1` … `--space-10`).
- Ancho máximo del contenido: **1200px**, centrado (Juxto usa ~73 % del ancho).
- Márgenes laterales: `clamp(20px, 6vw, 96px)`.
- Espacio entre secciones: 64px móvil / 128px escritorio (Juxto ~90px CSS entre bloques, un poco más de aire).
- Título de sección → contenido: 48px móvil / 80px escritorio (Juxto).
- Grid: 12 columnas, gap 24px; dos columnas iguales con 64px de separación para About, Experience y Contact (Juxto).
- Breakpoints: 375 / 768 / 1024 / 1280.
- Header fijo de 72px: menú hamburguesa a la izquierda; a la derecha, selector de idioma `EN · ES · FR` y botón de tema (Juxto + tu pedido de idiomas).

## 5. Componentes

### Header y menú (Juxto)
- Hamburguesa de 3 líneas (24×2px, separación 6px). Al abrir se convierte en **X**: la línea de arriba gira 45°, la del medio se desvanece y la de abajo gira -45°, en 300ms.
- Menú a pantalla completa con los links grandes en Bodoni Moda y el efecto "Explore" en hover. Escape cierra, el foco queda atrapado dentro y `aria-expanded` se actualiza.
- **Página actual vs hover** (links del menú): la página actual (`aria-current="page"`) va en `--color-accent-deep` (rosa profundo) sin subrayado y con un **punto** delante (no depende solo del color, no mueve el layout). El hover queda en rosa claro `--color-accent` (tema oscuro) o texto normal subrayado (tema claro).
- **Clic en el nombre** (`.logo`): hover/foco con teclado cambian a `--focus` (rosa claro en oscuro, `#C2185B` en claro; hover solo con puntero). Al pulsar (`:active`) se encoge a `scale(0.94)` en 120ms y vuelve en 200ms con `--ease`. Con `prefers-reduced-motion`: sin escala, solo el color.

### Botón de tema (Juxto)
- Cápsula de 64×34px con borde `--color-text` y un círculo rosa `--color-accent` de 26px.
- El círculo va a la izquierda en oscuro y a la derecha en claro (`translateX`, 300ms).
- `role="switch"` + `aria-checked` + `aria-label`.

### Selector de idioma (construido pero OCULTO por ahora)
- Texto `EN · ES · FR` en etiqueta pequeña; el idioma activo subrayado.
- Cambia a la misma página en el otro idioma.
- Se construye completo con su diseño, pero **no se muestra** hasta que existan las traducciones. Ver sección 9.

### Carpetas del inicio (Carter + íconos propios)
- 5 carpetas SVG dibujadas por nosotros, de **150×100px** en escritorio y 2 por fila en móvil. Van en una fila centrada con 36px de separación y la etiqueta 16px debajo.
- Cada carpeta lleva en la portada **el ícono de su sección**: About = cerebro, Projects = engrane/plano, Experience = maletín, Leadership = bandera, Contact = sobre.
- Hover y foco: la tapa se levanta (`rotateX(-25deg)`, origen abajo), asoma una hoja 12px y la carpeta sube 4px, en 250ms. Al hacer clic se va a la sección.
- Cada carpeta es un `<a>` con texto visible. El ícono es decorativo (`aria-hidden`).

### Botones (Marco)
- Forma de píldora (`border-radius: 999px`), altura mínima 46px, padding horizontal 24px, DM Sans 500.
- **Sólido**: fondo `--color-text`, texto `--color-bg`. **Línea**: borde 1.5px `--color-text`.
- Uso: "Download CV" (sólido) + "Contact" (línea), como Marco.

### Tarjeta de proyecto (Juxto + Marco + Berlanga)
- Imagen con radio de 16px. En escritorio, filas de 3 como Marco; Juxto usa 2 grandes, que se pueden usar para destacados.
- **Con página propia** (decisión del usuario, 2026-11-30): la tarjeta muestra **solo la imagen**, sin texto debajo (fechas, resumen y tags van en la página del proyecto). En hover o foco por teclado la imagen escala a 1.03 y sale desde la esquina inferior izquierda, encima de la foto, una **tira sólida** `--color-accent` con el título en `--color-on-accent` (300ms, solo transform/opacity). En pantallas sin hover (`hover: none`) la tira está siempre visible. Toda la tarjeta es un solo link y el título está siempre en el HTML (nombre accesible).
- **Sin página propia** (Berlanga): en hover aparece encima una capa `rgba(0,0,0,.6)` con título y detalles centrados. En móvil esa capa se muestra al tocar.

### Tarjeta de skill (Juxto)
- Rectángulo de fondo `#EEEEEE` (en claro, `#FFFFFF`), borde 1px con el token `--card-border` (`#BDBDBD` en oscuro, para separar las tarjetas al apilarse, más una sombra sutil hacia arriba; en claro = `--color-border`), radio 16px, padding 24px y alto mínimo 140px.
- Nombre en h3 y una línea de descripción a la izquierda; logo o ícono de 64px a la derecha.
- Software → su logo; skills que no son software → un ícono lineal.
- Los íconos lineales llevan color (solo el ícono, la tarjeta no cambia): tokens `--skill-*` con trazo profundo derivado de la paleta (azul `#1F6FA8`, ocre `#8F6A00`, magenta `#C2185B`, pizarra `#5E6A75`, rosa `#A0447E`, violeta `#7B3FA0`), todos ≥ 4.2:1 sobre `#EEEEEE` y `#FFFFFF`, con relleno suave al 14% (duotono). Decorativos (`aria-hidden`).

### Entrada de CV (Juxto experiences/education)
- Dos columnas: a la izquierda, título del puesto en h3, lugar y fecha en `--color-muted`, cada dato en su línea; a la derecha, un resumen de 2–3 líneas.
- Divisor `--color-border` entre entradas y 64px de separación.

### Métricas (Marco)
- Banda `--color-surface` con 4 columnas (2 en móvil). Cada una lleva una línea superior de 1px, el número en Bodoni Moda y la etiqueta en DM Sans pequeño.

### Foto con descripción (Marco)
- `<figure>` con imagen de radio 16px y `<figcaption>` debajo en `--color-muted`. Todas las fotos llevan descripción.

### Visor 3D (CAD del Prothesia Foot)
- El modelo va en formato **`.glb`** (glTF 2.0 binario, con compresión Draco, menos de 5 MB) y se muestra con el web component **`<model-viewer>`** de Google: el visitante puede girarlo, hacer zoom y verlo en pantalla completa.
- Caja de proporción 4:3 con radio 16px, fondo `--color-surface` e iluminación neutra. Al cargar gira solo y despacio, pero se detiene en cuanto el usuario lo toca. Con `prefers-reduced-motion` no gira solo.
- Mientras carga, o si no hay JS, se muestra una imagen fija (`poster`) del modelo con su `alt`. La librería se carga solo en esa página y cuando el visor entra en pantalla.
- Indicación pequeña debajo: "Drag to rotate · Scroll to zoom" (desde los archivos de traducción).

### Contacto (Juxto)
- Título enorme "Contact" en Bodoni Moda con un divisor debajo.
- Dos columnas: tus datos a la izquierda y el formulario a la derecha.
- Formulario: nombre y correo en la misma fila; debajo, mensaje y enviar a todo el ancho.
- Campos de 56px de alto (textarea de 160px), fondo `--color-field`, radio 16px, padding 16px y 20px entre campos. El botón enviar es claro, con radio 16px, como el de Juxto.
- El envío del formulario necesita un servicio; se decide en la parte técnica.

### 404, imagen OG y favicon
- **404** (`src/pages/404.astro`): h1 "404" en Bodoni, frase corta, botón sólido a Home y de línea a Projects; `noindex`. **Imagen OG** `public/og-image.png` (1200×630, fondo #121212, nombre DM Sans 800, frase, dominio y acento #F2A7C5), generada con `npm run og`. **Favicon**: monograma "m" oscuro sobre cuadro rosa #F2A7C5 (se ve igual en pestañas claras y oscuras), `public/favicon.svg`, `favicon.ico` (16/32/48) y `apple-touch-icon.png` (180), generados con `npm run favicons`.

### Footer (Juxto endpage)
- Banda de ancho completo con el tema invertido (claro en modo oscuro y viceversa).
- Tu nombre en DM Sans 800 a la izquierda, en dos líneas. A la derecha, íconos vectoriales de **LinkedIn y Google Scholar** de 32px, en `--color-bg` de la banda.
- Cada ícono lleva `aria-label`.

### Cursor personalizado (Juxto)
- Círculo de 16px blanco con `mix-blend-mode: difference`, así se ve negro sobre fondo claro y blanco sobre oscuro automáticamente.
- Sobre una **imagen** clicable (solo la imagen, no el título, fechas, resumen ni etiquetas) el punto se transforma en una **píldora** blanca de ~96×40px (`border-radius: 999px`) con **"VIEW"** en MAYÚSCULAS (DM Sans 700, 16px, tracking 0.04em, texto negro), manteniendo `mix-blend-mode: difference`. Transición: una sola forma blanca que crece del círculo de 16px a la píldora (clip-path, ~320ms) y después las letras de VIEW salen del centro (~100ms de retraso, ~240ms); al salir va al revés (letras se juntan, luego la forma se encoge). Seguimiento del ratón independiente de los FPS (~0.38 por cada 16.67ms). Con `prefers-reduced-motion` el cambio es instantáneo. Se marca la imagen con `data-cursor="view"`.
- Solo en dispositivos con ratón (`(hover: hover) and (pointer: fine)`). En pantallas táctiles se usa el cursor normal. Con ratón se oculta la flecha del sistema (`cursor: none` vía clase `has-cursor` en `<html>`); los campos de texto conservan su cursor y ahí el círculo se oculta.
- Nunca oculta el foco de teclado. Con `prefers-reduced-motion`, el círculo se pega al ratón sin efecto de seguimiento retrasado.

## 6. Animaciones
Todas propias. Easing base: `cubic-bezier(0.2, 0.8, 0.2, 1)`. Con `prefers-reduced-motion: reduce`, **todo aparece sin movimiento** (regla de `web-tecnico`). Sin JavaScript, todo el contenido se ve.

| Efecto | Cómo funciona (para recrearlo) | Dónde | Origen |
|---|---|---|---|
| **Texto que aparece desenfocado** | Cada línea o palabra empieza en `opacity:0; filter: blur(10px); translateY(10px)` y pasa a nítida en 700ms, con 80ms de retraso entre palabras. | Nombre e intro del inicio, títulos grandes | Juxto inicio (estados `blur(10px)` + `translateY(10px)` vistos en su HTML) |
| **Aparición al hacer scroll** | Los bloques suben 40px y aparecen en 800ms al entrar en pantalla (`IntersectionObserver` con `rootMargin: 0 0 -8% 0`). El retraso escalonado se marca con `--d`. Solo se ocultan si existe la clase `.js` en `<html>`. | Todas las secciones | Juxto about/contact (`translateY(50px)`) + Marco (`.rise`, 28px, 800ms) |
| **Texto que sale de detrás de la imagen** | El texto está dentro de un contenedor con `overflow: clip` y entra desde `translateY(100%)`, como una máscara, en 900ms al hacer scroll. | Páginas de proyecto | Juxto proyectos (estado inicial `perspective(1200px) translateY(40px)`) |
| **Skills que se apilan** | La columna izquierda es `position: sticky`. Cada tarjeta de la derecha también es sticky, con `top` creciente (header + n·16px), así al hacer scroll suben y se apilan. Cuando termina la lista, el sticky se libera y aparece la siguiente sección. Es CSS puro, sin JS. | About (lado "left brain") | Juxto about-3/about-5 |
| **"Explore" en hover** | Junto al título-link crece una línea de 0 a 48px (`scaleX`, origen izquierda, 300ms) y luego aparece la palabra "EXPLORE" (opacidad + 6px). También ocurre con foco de teclado. | Títulos de secciones dentro de las páginas, links del menú y "left/right brain" | Juxto about-2 |
| **Hamburguesa → X** | Ver Header. 300ms. | Header | Juxto |
| **Cambio de tema** | Los colores cambian con una transición de 400ms en `background-color` y `color`. Un script inline en `<head>` aplica el tema antes de pintar, para evitar el parpadeo. Con reduced-motion el cambio es instantáneo. | Global | Juxto inicio-3 |
| **Carpeta que se abre** | Ver Carpetas. 250ms. | Inicio | Carter (concepto) |
| **Carrusel de fotos** | Fundido cruzado de 0.8s entre fotos cada **3s**. Se pausa con hover o foco y tiene un botón visible de pausa/play. Con reduced-motion no avanza solo. | Leadership | Marco (`.slides img`, fundido de 0.8s) + tu pedido de 3s |
| **Hover de proyecto** | Ver Tarjeta de proyecto. 300ms. | Projects, "Other projects" | Juxto / Berlanga (capa `rgba(0,0,0,.6)` vista en su CSS) |

Solo se animan `transform`, `opacity` y `filter`. Si alguna animación necesita JS más allá de `IntersectionObserver`, se usa GSAP solo en esa página.

## 7. Páginas y secciones
Idiomas: **inglés principal** (`/`), español (`/es/`) y francés (`/fr/`), con i18n de Astro (ver sección 9; por ahora solo inglés está publicado). Orden del menú y de las carpetas: **About → Projects → Experience → Leadership → Contact**.

1. **Inicio** (Carter): tu nombre grande y un subtítulo corto centrados, con texto desenfocado (Juxto). Debajo, las 5 carpetas. Nada más. Footer.
2. **About**: foto con texto corto al lado (Juxto). Collage de imágenes asimétrico que ocupa ~75 % del ancho, con solapes y huecos (Carter about-1). Debajo, dos imágenes clicables, **Left brain** y **Right brain** (tu idea):
   - **Color de los dibujos (`BrainCard`):** Left brain azul (`--brain-left`: oscuro `#49A5D9`, claro `#1F6FA8`) y Right brain rosa (`--brain-right`: oscuro `#F2A7C5`, claro `#C2185B`). Tokens en `global.css`; solo colorean el trazo del SVG.
   - **Mariachi (instrumentos):** `--mariachi-green` #154734 (fondo de la ficha) y `--mariachi-gold` #FFB81C (dibujo y nombre), iguales en claro y oscuro; contraste dorado/verde ≈ 6:1. Solo los instrumentos marcados `mariachi: true` en el JSON (Guitar, Vihuela, Guitarrón, Vocals) los usan, agrupados primero junto a la nota "Mariachi Osos Dorados at Baylor"; el resto usa el estilo normal.
   - *Left brain* → research interests y skills apiladas (Juxto).
   - *Right brain* → gustos personales (Carter about-2): "What I'm listening to" (4 álbumes, cuadrados), "What I'm reading" (5 libros, 2:3; en escritorio fila de 5, en móvil 2 columnas), instrumentos, idiomas y "What I write" (lleva a la sección Écriture de Projects). Nombre y autor o año debajo de cada portada.
3. **Projects**: intro centrada y proyectos en **3 grupos con su h2: Research, Engineering, Professional** (campo `group` de la colección), en tarjetas de solo imagen en filas de 3 (Marco engineering), con la tira-título en hover/foco y el cursor "VIEW". Al final, la sección Écriture.
   - **Página de cada proyecto** (Juxto atlas): título grande, texto que sale de detrás de las imágenes, **videos incrustados** (`<video>` propio o YouTube en modo lite), **visor 3D** en Prothesia Foot, y al final **"Other projects"** con las mismas tarjetas y efectos.
4. **Experience**: entradas de CV a dos columnas (Juxto), primero Experience y luego Education (Juxto education). Al final, botones "View CV in new tab", "Download CV" (PDF) y "Contact", con el PDF incrustado en la página desde 768px (en móvil solo los botones).
   - **Regreso al final de cada página** (botón de línea): About, Projects, Experience, Leadership y Contact → Home; Left/Right brain → About; cada proyecto → Projects; cada organización → Leadership.
5. **Leadership**: carrusel de fotos con descripción (Marco + 3s). Debajo, tarjetas de cada organización.
   - **Página de cada organización** (estructura de Marco SHPE, con **tu propio contenido**): navegación entre organizaciones arriba, link de regreso, título grande serif, resumen y rol, foto principal con descripción, banda de métricas y galería de fotos, cada una con su descripción.
6. **Contact** (Juxto): ver componente Contacto.

## 8. Imágenes
- Fotos propias en `src/assets/`, siempre con `<Image />` de Astro (WebP/AVIF automático) y `alt` descriptivo.
- Proporciones: tarjetas 4:3, collage libre, portadas de libros 2:3, álbumes 1:1.
- El CV en PDF va en `public/cv/`; se muestra incrustado, sin imagen de vista previa.
- Nunca usar imágenes de `referencias/` en el sitio.

## 9. Idiomas (i18n) — estructura desde el inicio, contenido solo en inglés
El contenido se escribe **primero solo en inglés**, pero la estructura multilingüe existe desde la primera sección para no rehacer nada después.

1. **Configuración de Astro** (`astro.config.mjs`): `i18n` con `locales: ["en", "es", "fr"]`, `defaultLocale: "en"` y `routing.prefixDefaultLocale: false`. Así el inglés vive en `/`, el español en `/es/` y el francés en `/fr/`.
2. **Cero textos escritos directo en los componentes.** Todo texto visible sale de archivos de traducción por idioma:
   - `src/i18n/ui.ts`: un objeto por idioma (`en`, `es`, `fr`) con las mismas claves (p. ej. `nav.about`, `footer.copyright`); `t(locale, key, params?)` en `src/i18n/utils.ts` cae a inglés si falta una clave y reemplaza `{param}`.
   - Un helper `t(locale, "clave")` en `src/i18n/utils.ts`. Si falta una clave en `es` o `fr`, usa la de `en`.
   - Los textos largos (proyectos, experiencia, liderazgo) van en content collections con un archivo por idioma (p. ej. `src/content/projects/en/…`, `…/es/…`). Por ahora solo existe `en`.
   - También se traducen `alt`, `aria-label`, `<title>`, meta description y `lang` del `<html>`.
3. **Selector de idioma oculto, fácil de activar:**
   - Una sola opción en `src/config/site.ts`: `showLanguageSwitcher: false` y `enabledLocales: ["en"]`.
   - Con `false`, el selector no se muestra y las páginas `/es/` y `/fr/` no se generan, para que no haya páginas a medio traducir.
   - Para activarlo: poner `showLanguageSwitcher: true` y añadir `"es"` y/o `"fr"` a `enabledLocales` cuando existan sus traducciones.
4. **Primera tarea técnica del layout base:** builder construye esta estructura junto con el header. codex-reviewer verifica que no haya textos escritos directo en ningún componente.

## 10. Pendiente de contenido (de `contexto/`)
Nombre para mostrar y subtítulo, foto(s), proyectos, experiencia/educación, organizaciones de liderazgo y sus métricas, gustos (música, libros), links de LinkedIn y Google Scholar, y el CV en PDF.
