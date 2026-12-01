# PROGRESO — memoria del proyecto
> Solo el arquitecto (Opus) lo actualiza. Máximo 40 líneas: resumir y borrar lo viejo.
> Última actualización: 2026-12-01

## Estado actual
Secciones 1–8 terminadas. Publicado en miguelramos-cabrera.com (GitHub público miguelramos-creator/mi-portafolio; Worker `miguelramos-cabrera`, `wrangler.jsonc`, assets ./dist). **PROGRESO.md y VERIFICAR.md son solo locales** (en .gitignore y borrados del historial antes de subir; respaldo en bundle). Usuario revisando con `VERIFICAR.md` (añadir cada sección nueva). Fotos con relleno. Nombre decidido: "miguel ramos" (se borró /prueba-inicio; `Home.astro` y la prop `noindex` de BaseLayout se quedan). S5 confirmada por el usuario.

## Plan de construcción (aprobado 2026-11-30)
1 Base · 2 Copia de fotos · 3 Inicio · 4 About · 5 Right brain · 6 Projects · 7 Página de proyecto + visor 3D · 8 Experience · 9 Leadership · 10 Contact (preguntar servicio de envío) · 11 Técnicas (404, SEO, sitemap) · 12 Revisión final.

## Secciones terminadas
- Setup: sub-agentes, CLAUDE.md, AGENTS.md, skill `web-tecnico`, DESIGN.md; contexto/ (bio, proyectos, links, `fotos/` 65 rellenos + LISTA-FOTOS.md, `escritos/`). **S1 Base:** i18n (`src/i18n/ui.ts` + `t()` con fallback y `{param}`), `src/config/site.ts`, tokens en `src/styles/global.css` (+ `--focus` #C2185B en claro), fuentes @fontsource, `BaseLayout` (oscuro sin parpadeo), Header (sticky 72px, menú con `data-menu-ready` + `inert`), ThemeToggle, LanguageSwitcher oculto, Footer con copyright, `src/scripts/animations.ts` (`data-reveal`, `data-blur-in`). index.astro es temporal.
- **S2 Fotos:** `npm run fotos` (`scripts/copiar-fotos.mjs`, sharp) copia contexto/fotos/{yo,proyectos,leadership} → `src/assets/fotos/` (jpg ≤2400px, sin EXIF); extras permitidos → `public/`; ignora enlaces y rutas fuera; resume reales vs. rellenos.
- **S3 Inicio:** `index.astro` (nombre + frase con blur-in) + `Folder.astro` (SVG propio, 5 íconos, tapa que se abre; 2+2+1 / 3+2 / 5). Páginas provisionales `ComingSoon.astro` en /about, /projects, /experience, /leadership, /contact (se reemplazan en S4–S10). `[data-reveal]` visible al recibir foco.
- **S4 About:** `content.config.ts` (colecciones `about-bio/research/skills`, `en.json`), /about (retrato + bio, collage 6, `BrainCard` Left/Right), /about/left-brain (intereses + skills sticky solo con motion, `SkillIcon`; Research interests = 5 `ResearchCard` desplegables {title, summary, detail[]}, textos del usuario; cerebros azul/rosa con `--brain-left/right`). Resúmenes de skills y alt genéricos: pendiente que el usuario los revise.
- **S5 Right brain:** /about/right-brain con colección `about-right` (álbumes, libros con `lang` y `fullTitle` opcional, 14 instrumentos con `mariachi`/`lang`, idiomas) y `CoverArt.astro` (portadas tipográficas; acepta `image`). Mariachi: fichas `--mariachi-green` #154734 + `--mariachi-gold` #FFB81C. Tarjeta "What I write" → `/projects#ecriture`.
- **S6 Projects:** colección `projects` con `group` (research/engineering/professional) y `order` dentro del grupo; `/projects` en 3 h2 + `#ecriture` al final. `ProjectCard`: un solo `<a>` con imagen (alt="") y tira-título (hover/focus-within; siempre visible en `hover: none`). `CustomCursor` (VIEW sobre `.media`, solo mouse). Títulos de proyecto NO se cambian (decisión del usuario). Turbidímetro → `omius-internship` "OMIUS Internship" (carpeta de foto sigue `omius-ipa/`).
- **S7 Página de proyecto:** `/projects/[slug]` con datos de la tarjeta + cuerpo markdown + "Other projects". Visor `<model-viewer>` (npm `@google/model-viewer`, import diferido) vía campo `model`; si falta el .glb en `public/` muestra "3D model coming soon". Pendiente: `poster` real cuando exista el .glb; `org` opcional (no inventar).
- **S8 Experience:** colección `experience` (en.json): 6 puestos (BRIC ×2, OMIUS, Audiologica, Gait study, La Luz) con links "Related project" + Education (Baylor, Computación del Golfo). Botón CV solo si existe `public/cv/CV_publico.pdf` (si no, "CV coming soon"). Pendiente: usuario revisa resúmenes e intro.

## Decisiones importantes
- **Ramas:** en vivo en miguelramos-cabrera.com (push a `master` = publicar). Trabajar en `desarrollo`; tras cada sección aprobada commit + push a `desarrollo` (respaldo). NUNCA push/merge a `master` sin "publica"; entonces: build OK → merge desarrollo→master → push → volver a desarrollo.
- Opus arquitecto; builder (sonnet) todo lo visual; helper (haiku) tareas chicas; Codex: revisar, analizar imágenes, tareas técnicas no visuales. Un agente edita a la vez; 1 intento por llamada a Codex (máx. 3 min); máx. 2 rondas de corrección; 1 commit por sección.
- Privado fuera de Git: `contexto/`, `referencias/`, `skills-revisar/`. Fotos: originales en contexto/fotos → se copian y optimizan a `src/assets/fotos/` (sin EXIF); CV_publico.pdf, .glb y videos → `public/`. Nunca el CV original.
- Diseño: base Juxto (#121212 / #EEEEEE + rosa #F2A7C5), carpetas con colores de Carter. **Oscuro por defecto**, botón a claro. Fuentes (solo 2): Bodoni Moda **700** en títulos + DM Sans (nombre en 800).
- Inicio: nombre + frase + 5 carpetas con ícono por sección. Orden: About → Projects → Experience → Leadership → Contact.
- i18n desde el inicio (en principal; es/fr después); todo texto en archivos de traducción; selector construido pero oculto.
- Gait study y cámara laparoscópica solo en Experience (no en Projects).
- Leadership: SHPE (página con todo lo de la organización; 6 métricas, el rover como actividad) + Mariachi.
- Contacto público: solo email del CV + "Waco, TX". Frase hero: "Biomechanical engineer building low-cost devices that work with the body."
- **Skills:** biblioteca en `%USERPROFILE%\skills-biblioteca\` (`originales\` ⏳/✅, `mis-skills\`, `INDICE.md`). Buscar primero en mis-skills, luego solo ✅ de originales; candidatas → `skills-revisar/`; instalar solo con OK del usuario; nunca usar ⏳. Instaladas: `web-tecnico`, `escritura-humana` (2026-11-30). **Reversible:** textos previos guardados en el tag git `textos-antes-escritura-humana`; cada pasada de la skill va en su propio commit `style(textos): ...` (sin mezclar con código) para poder hacer `git revert` y volver al estilo antiguo si el usuario lo pide.
- Tono: profesional cercano, primera persona, nada inventado, sin presumir. Prothesia CAD: `.glb` + `<model-viewer>`.
- **Rutas (revisar en cada sección y antes de publicar):** ningún archivo del sitio (src/, public/, astro.config) apunta a `contexto/`, `referencias/` ni `skills-revisar/` (solo `scripts/copiar-fotos.mjs` lee contexto/fotos, y no es parte del sitio); nombres de archivo con mayúsculas/minúsculas idénticas al código (Cloudflare usa Linux; git aquí tiene `ignorecase=true`: renombrar solo mayúsculas con `git mv`). Verificado antes de publicar (2026-12-01): 0 refs privadas, 72 refs OK, 129 archivos en git iguales a disco, fotos sin EXIF.

## Siguiente paso
Conectar Cloudflare (paso a paso con el usuario) → S9 Leadership → S10 Contact (decidir servicio del formulario). Usuario revisa VERIFICAR.md S1–S4, S6–S8.

## Problemas pendientes
- PowerShell bloquea npm.ps1 → usar `npm.cmd`. Tras cambiar `content.config.ts`, si el dev muestra páginas/listas vacías (pero el build sí): `astro dev stop`, borrar `node_modules/.astro` y `.astro/data-store.json`, `astro dev --background`. Codex en Windows: rutas absolutas (error 267); `codex exec -i`: prompt ANTES de las `-i`.
- Dominio miguelramos-cabrera.com + Email Routing hello@ → Gmail del usuario (verificado): formulario con Worker `send_email` + Turnstile, sin servicio externo. **Pendiente del usuario:** Gmail "Enviar como" con hello@ y añadir `include:_spf.google.com` al SPF existente. Por confirmar: paper BMES "DIW PDMS" asociado a Microfluidic. Pendiente del usuario: fotos, CV_publico.pdf, prothesia-foot.glb, escritos, videos.
