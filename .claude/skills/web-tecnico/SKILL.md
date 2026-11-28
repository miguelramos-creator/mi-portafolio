---
name: web-tecnico
description: Reglas técnicas para construir y revisar las secciones del portafolio en Astro - robustez, responsive, accesibilidad y rendimiento. Úsala al construir o revisar cualquier sección o página. No define estilo visual (eso lo decide DESIGN.md).
---

# Web técnico — portafolio en Astro

Solo reglas **técnicas**. Colores, fuentes, layout, efectos y animaciones concretas los decide `DESIGN.md`; si algo de aquí choca con `DESIGN.md` en lo visual, manda `DESIGN.md`. Si choca en accesibilidad, avisa al arquitecto.

Esta skill no trae scripts ni permisos: todo se comprueba leyendo el código, con `npm run build` y con el navegador.

## 1. Robustez: el contenido nunca depende del JavaScript
- Todo el texto, links, imágenes y navegación están en el HTML que genera Astro. El JS solo **mejora**, nunca muestra contenido.
- Por defecto, cero JS en el cliente. `client:*` solo si la interacción lo exige, y el más ligero (`client:visible` / `client:idle` antes que `client:load`).
- **Sí se puede usar JS para animaciones** (por ejemplo GSAP + ScrollTrigger, instalado con npm) cuando `DESIGN.md` lo pida. Condiciones: el contenido se ve completo sin JS, la animación se salta si `prefers-reduced-motion: reduce` está activo, y la librería se carga solo en las páginas/secciones que la usan.
- Nada empieza oculto (`opacity: 0`) solo en CSS esperando a que el JS lo revele. Si hay animación de entrada, el estado oculto se aplica desde JS (p. ej. una clase `.js` en `<html>`), así sin JS todo se ve.
- `IntersectionObserver`: `threshold` ≤ 0.1 y un respaldo (`setTimeout` ~3 s) que revela lo que siga oculto. Imágenes grandes al final de la página nunca deben quedarse invisibles.
- Cada inicialización de JS en su propio `try/catch`: si una falla, las demás siguen.
- Montajes idempotentes: ejecutar el script dos veces no duplica contenido (importante con View Transitions de Astro: usa `astro:page-load`).
- Un solo bucle `requestAnimationFrame` compartido, no uno por componente.
- Cero errores en consola y cero 404 (imágenes, fuentes, scripts).

## 2. Responsive
- Mobile-first. Probar en **375, 768, 1024 y 1280 px**. 1024 es donde más se rompe.
- Sin scroll horizontal en ningún ancho (`overflow-x` solo como último recurso, y entonces `overflow: clip`, no `hidden`).
- Títulos grandes con `clamp()` y un máximo que **no corte letras** en los bordes; prueba la palabra más larga.
- Filas de tarjetas: `grid` con `auto-fit/minmax` para que no queden en "2 líneas raras" en anchos intermedios.
- Altura de pantalla completa con `100svh` / `100dvh`, no `100vh` (salto en iOS por la barra del navegador).
- `position: sticky` no funciona si un ancestro tiene `overflow: hidden` → usar `overflow: clip`. Revisa que el elemento sticky no quede tapado por la navegación fija (`top` = alto del nav).
- Carruseles horizontales: `overflow-x: auto` recorta también en vertical → dejar padding para sombras/insignias.
- Nada importante que funcione **solo con hover**: en móvil no existe.
- La versión móvil es una composición pensada, no el escritorio encogido.

## 3. Accesibilidad (WCAG AA mínimo)
- HTML semántico: `header`, `nav`, `main`, `section`, `footer`. **Un solo `<h1>` por página**, luego `h2`, `h3` en orden.
- Skip-link ("Saltar al contenido") al inicio del `body`, visible al recibir foco.
- `:focus-visible` con contorno claro. Nunca `outline: none` sin reemplazo.
- `alt` en toda imagen: descriptivo, o `alt=""` si es decorativa. Elementos decorativos con `aria-hidden="true"`.
- Botones/links solo con icono → `aria-label`. Links con texto que tenga sentido fuera de contexto (nada de "clic aquí").
- Formularios: cada input con su `<label>`; errores anunciados con texto, no solo color.
- Contraste: texto normal ≥ 4.5:1, texto grande ≥ 3:1. Verificar con los colores de `DESIGN.md`.
- Todo usable con teclado (Tab, Enter, Escape). Menús/modales: Escape cierra, el foco vuelve al botón que los abrió, y el foco queda atrapado dentro mientras están abiertos.
- `lang` correcto en `<html>`.

### `prefers-reduced-motion` — SIEMPRE se respeta
- Con `reduce` activo: sin parallax, sin autoplay de video, sin marquees ni movimientos infinitos, sin animaciones de entrada con desplazamiento grande, `scroll-behavior: auto`.
- Lo que se puede mantener: cambios de color/opacidad en hover y transiciones cortas (≤ 200 ms) sin movimiento.
- El contenido aparece igual, solo que sin animación. Patrón base:
  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
  }
  ```
- En JS: `matchMedia('(prefers-reduced-motion: reduce)').matches` antes de iniciar cualquier animación.
- Nota: muchos Windows lo traen activado por defecto. Eso **no** es motivo para ignorarlo; si el sitio se ve "plano" así, el diseño sin movimiento tiene que verse bien por sí solo.

## 4. Rendimiento
- Imágenes con `<Image />` o `<Picture />` de `astro:assets` (WebP/AVIF automáticos, `width`/`height` para evitar saltos de layout). Imágenes locales en `src/assets/`.
- Imagen principal (hero): `loading="eager"` + `fetchpriority="high"`. El resto: lazy (por defecto en `<Image />`).
- Ninguna imagen > 250 KB salvo el hero.
- Fuentes: máximo 2 familias y pocos pesos; preferir fuentes autoalojadas (Fontsource o la API de fuentes de Astro) con `font-display: swap`.
- CSS dentro de los componentes `.astro` (con alcance automático); evitar duplicar estilos y valores sueltos: usar las variables CSS de `DESIGN.md`.
- `backdrop-filter` siempre con un fondo sólido/semitransparente de respaldo.
- Animar solo `transform` y `opacity` (no `width`, `top`, `box-shadow` en bucle).
- Evitar saltos de layout: no cambiar el texto de un título con JS después de pintarlo.
- Meta Lighthouse (móvil): Rendimiento ≥ 90, Accesibilidad ≥ 95, Buenas prácticas ≥ 95, SEO ≥ 90.

## 5. Checklist antes de dar una sección por terminada
1. `npm run build` sin errores ni warnings nuevos.
2. Sin JS (DevTools → desactivar JavaScript): todo el contenido se ve y la navegación funciona.
3. Con `prefers-reduced-motion: reduce` (DevTools → Rendering): todo se ve, nada se mueve de más.
4. 375 / 768 / 1024 / 1280 px: sin scroll horizontal, sin texto cortado.
5. Navegación completa con teclado y foco visible.
6. Consola limpia y sin 404.
7. Imágenes con `astro:assets`, `alt` correcto, hero priorizado.
8. Colores, tipografía y espaciado solo desde las variables de `DESIGN.md`.
