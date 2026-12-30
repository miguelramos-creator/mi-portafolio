# PROGRESO — memoria del proyecto
> Solo el arquitecto (Opus) lo actualiza. Máximo 40 líneas: resumir y borrar lo viejo.
> Última actualización: 2026-12-30

## Estado actual
Secciones 1–11 + Écriture terminadas. **En vivo (2026-12-21): master = e833a98** (todo publicado) en miguelramos-cabrera.com (GitHub público miguelramos-creator/mi-portafolio; Worker `miguelramos-cabrera`, assets ./dist). PROGRESO.md va en Git (repo público: nada privado); VERIFICAR.md solo local. Nombre: "miguel ramos". **Contact funciona en vivo** (Turnstile + `send_email`; los correos llegan al Gmail del usuario).

## Plan (aprobado 2026-11-30)
1 Base · 2 Fotos · 3 Inicio · 4 About · 5 Right brain · 6 Projects · 7 Página de proyecto + visor 3D · 8 Experience · 9 Leadership · 10 Contact · 11 Técnicas · 12 Revisión final (pendiente).

## Secciones terminadas (resumen; el código manda)
- **Base/Fotos/Inicio:** i18n `src/i18n/ui.ts` (`t()`), `src/config/site.ts`, tokens en `global.css`, BaseLayout/Header/Footer/ThemeToggle, `animations.ts` (`data-reveal`, `data-blur-in`). `npm run fotos` (`scripts/copiar-fotos.mjs`, sharp) copia contexto/fotos → `src/assets/fotos/` (≤2400px, sin EXIF), extras → `public/`; resume reales vs. rellenos. Inicio = nombre + frase + `Folder.astro` (5 carpetas).
- **About:** `content.config.ts` (about-bio/research/skills), /about (retrato + bio + collage 6 + BrainCard), /about/left-brain, /about/right-brain (colección `about-right`; discos y libros con `image` opcional → `src/assets/portadas/`, sacadas de iTunes API y Open Library; sin imagen cae a `CoverArt` tipográfica). Mariachi: `--mariachi-green/gold`. Fotos reales: retrato y collage (el lugar 6 repite la foto del retrato a petición del usuario; el 5 usa `pos`).
- **Projects:** colección `projects` (`group`, `order`), `ProjectCard` (hover/foco, `CustomCursor`), `/projects/[slug]` con visor `<model-viewer>` por campo `model` (.glb en `public/models/`; sin archivo → "3D model coming soon"), `gallery`, `modelOrbit` (camera-orbit inicial) y `hideCoverOnPage` (oculta la portada solo en la página). Títulos NO se cambian. **Microfluidic:** visor con `microfluidic-collector.glb` (capa PDMS 50.8×25.4×0.06 mm, convertida de STL), portada = foto del cuarto limpio (solo tarjeta), Result = manuscrito enviado a *ACS Applied Engineering Materials* (2026) (cita completa, "submitted"); sustituye al abstract BMES. Prothesia: falta `public/models/prothesia-foot.glb`.
- **Experience/Leadership:** colecciones `experience` y `leadership` (yaml). CV público en `public/cv/` (`/cv`). `/leadership/[slug]`: con métricas, foto a la izquierda y cifras a la derecha (`intro-split`, ≥768px); sin métricas, foto ancha. Carrusel SHPE = 4 fotos reales con alt reales; hero SHPE = tarjeta "President" (la imagen trae "Veracruz, Mexico" horneado; publicado así, el usuario lo sabe).
- **Contact:** `/contact` + `worker/index.ts` (POST /api/contact, urlencoded ≤16 KiB, Origin permitido, Turnstile action `contact` + hostname, `send_email` binding EMAIL → Gmail, observabilidad y `console.error` solo con motivos, nunca datos del visitante). `PUBLIC_TURNSTILE_SITE_KEY` = variable de BUILD en Cloudflare; `TURNSTILE_SECRET` = secreto del Worker y debe ser la **Secret Key** (si no, Siteverify responde 400 `invalid-input-secret`).
- **Écriture + S11:** colección `ecriture` (3 PDFs en `public/escritos/`), sitemap, robots, SEO/og, JSON-LD, 404, favicons (`npm run og`, `npm run favicons`).

## Decisiones importantes
- **Ramas:** push a `master` = publicar. Trabajar en `desarrollo`, 1 commit por sección + push (respaldo). NUNCA push/merge a `master` sin "publica" (cada vez); entonces: build OK → merge desarrollo→master → push → volver a desarrollo.
- Opus arquitecto; builder (sonnet) lo visual; helper (haiku) tareas chicas; Codex: revisar/analizar imágenes. Un agente edita a la vez; máx. 2 rondas de corrección.
- Privado fuera de Git: `contexto/`, `referencias/`, `skills-revisar/`. Nunca el CV original. Ningún archivo del sitio apunta a esas carpetas; mayúsculas/minúsculas exactas (Linux; `git mv` para renombrar solo mayúsculas).
- Diseño: Juxto (#121212/#EEEEEE + rosa #F2A7C5), oscuro por defecto; Bodoni Moda 700 + DM Sans. i18n desde el inicio (en; es/fr después; selector oculto). Tono: profesional cercano, primera persona, nada inventado. Contacto público: solo hello@ (sin ubicación).
- Skills: biblioteca en `%USERPROFILE%\skills-biblioteca\`; instaladas `web-tecnico`, `escritura-humana` (reversible: tag `textos-antes-escritura-humana`).
- **STL→GLB:** `blender --background --python scripts/stl-a-glb.py -- in.stl out.glb` (Blender 5.2 en `C:\Program Files\Blender Foundation\Blender 5.2`).

## Siguiente paso
Usuario: revisar `VERIFICAR.md` (S8–S13) y lo nuevo en el dev; pasar `prothesia-foot` (STL/.glb), más fotos reales, escritos y videos; Gmail "Enviar como" hello@ y SPF `include:_spf.google.com`. Después S12 revisión final (codex-visual). Revisar fechas de Microfluidic ("Jan 2025 – May 2026", ¿"Present"?). "Veracruz" en la tarjeta SHPE se queda (decisión del usuario).
2026-12-30 (publicado): botones de regreso al final (`BackLink.astro`), CV incrustado en /experience ≥768px (`CvViewer.astro`, también en /cv, que ya nadie enlaza: decidir si se deja) y página del sensor MoS₂ con fotos nuevas y texto sin detalles técnicos. Codex falló al revisar los botones (EXIT=1). También publicado: CV nuevo (dic 2026) en `public/cv/`; el texto del sensor en Experience aún no coincide con ese CV.

## Dónde nos quedamos (2026-12-30)
- **En `desarrollo`, SIN publicar:** `/projects/gear-train` (Engineering): texto, 8 figuras (`ProjectFigures.astro`), reporte PDF en `public/docs/gear-train/` y portada render (`scripts/render-gear-train.py`). El usuario aún no la revisa.
- **Gear train, falta:** modelo en Fusion 360 (primero configurar el conector) → `public/models/gear-train.glb`; revisión de Codex (su sesión caducó: `codex login`); ver si la portada se gira o acerca.
- **Otros:** texto del sensor en Experience ≠ CV nuevo; página de First Stamps (el usuario tiene el mensaje para reunir material); subir conferencias a Google Scholar.

## Problemas pendientes
- PowerShell bloquea npm.ps1 → `npm.cmd`. Dev (Astro 7): `node node_modules/astro/bin/astro.mjs dev stop` / `dev --background`. Tras cambiar `content.config.ts` el dev muestra listas vacías (el build sí): parar, borrar `node_modules/.astro` y `.astro/data-store.json`, arrancar. Codex en Windows: rutas absolutas.
- Pendientes del usuario: alts/summaries por revisar (skills, Experience, Leadership), métricas con año de SHPE. Portadas de libros son escaneos pequeños (Las mentiras de mis maestros la peor); son carátulas con derechos de terceros.
