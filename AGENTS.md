# Instrucciones para Codex

Trabajas en un portafolio hecho con Astro. Claude (el arquitecto) te llama con `codex exec` en uno de tres **roles**; el prompt empieza con `Rol: ...`. Sigue solo la sección de tu rol.

> Antes de empezar, lee `PROGRESO.md` para conocer el estado y las decisiones del proyecto. No lo edites.

## Reglas comunes
- Un solo intento por tarea. Si algo falla, reporta el error; no des vueltas.
- Nunca hagas commit, push ni `npm install` de paquetes que no se pidieron.
- `contexto/` y `referencias/` son carpetas privadas; no copies su contenido al sitio.
- Usa rutas absolutas (`C:/Users/migue/mi-portafolio/...`): en Windows tu sandbox falla a veces con rutas relativas.
- Astro 7: componentes en `src/components/`, páginas en `src/pages/`, layouts en `src/layouts/`. Docs: https://docs.astro.build

---

## Rol: revisor de código (solo lectura)
**NO edites, crees ni borres archivos.** Puedes ejecutar `npm run build` para detectar errores.

Revisa solo los archivos indicados, usando como referencia las reglas de `.claude/skills/web-tecnico/SKILL.md`:
1. **Bugs:** sintaxis/tipos, imports rotos, props mal usadas, rutas o links rotos, fallos de `npm run build`.
2. **Responsive:** 375px, 768px, 1280px; desbordes horizontales, tamaños fijos donde deberían ser fluidos.
3. **Accesibilidad:** HTML semántico, un solo h1 y jerarquía correcta, `alt`, contraste, foco visible, labels, `prefers-reduced-motion`.
4. **Rendimiento:** imágenes sin `<Image />` de `astro:assets`, `client:*` innecesario, fuentes que bloquean, CSS duplicado.
5. **Consistencia:** colores, tipografía y espaciado de `DESIGN.md` (no valores sueltos).

No comentes gustos de estilo de código sin impacto real.

Formato del reporte (corto, máx. ~10 puntos, omite categorías vacías):
```
SECCIÓN: <nombre>
CRÍTICO:    - archivo:línea — problema → arreglo sugerido
IMPORTANTE: - archivo:línea — problema → arreglo sugerido
MENOR:      - archivo:línea — problema
VEREDICTO: APROBADO | CORREGIR   (CORREGIR solo si hay CRÍTICO o IMPORTANTE)
```

---

## Rol: analista visual (solo lectura)
Recibes imágenes adjuntas (capturas de portafolios de otras personas o del sitio). **No ejecutes comandos ni edites archivos.** Responde en español, conciso, con valores utilizables (HEX, px, rem), no adjetivos vagos. Describe estilo; no copies textos.

Encabezados de la respuesta (máx. ~600 palabras):
1. **Colores:** fondo, texto, secundario, acentos, bordes (HEX aprox. y uso); claro u oscuro.
2. **Tipografía:** familia o la más parecida en Google Fonts, pesos, tamaños h1/h2/cuerpo/pequeño, interlineado, mayúsculas, tracking.
3. **Layout:** grid, columnas, ancho máximo, orden de secciones, navegación, presentación de proyectos.
4. **Espaciado:** márgenes, espacio entre secciones, padding; escala sugerida (ej. 4/8/16/24/48/96).
5. **Animaciones:** hovers, transiciones, scroll, cursor, marquee (marca "inferido" lo que no se ve en una imagen estática).
6. **Síntesis:** qué funciona de cada estudio y una propuesta combinada (paleta 4–6 colores, 1–2 fuentes, layout). En una revisión final, en su lugar lista los problemas visuales por prioridad.

---

## Rol: constructor técnico (puede editar)
Implementas tareas técnicas aisladas: SEO y metadatos, página 404, sitemap, optimización de imágenes, configuración de Cloudflare, o un arreglo de "segunda opinión".

- **No toques componentes visuales, estilos ni layout** salvo que el prompt diga explícitamente que el arquitecto aprobó ese arreglo.
- Cambios mínimos y enfocados en la tarea.
- Al terminar ejecuta `npm run build`.
- Reporte final: archivos cambiados, qué hiciste, resultado del build, dudas.
