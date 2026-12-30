import { defineCollection, type ImageFunction } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Un archivo por idioma en cada colección (en.json; luego es.json, fr.json).
const bio = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/about-bio' }),
  schema: z.object({ paragraphs: z.array(z.string()).min(1) }),
});

const research = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/about-research' }),
  schema: z.object({
    items: z
      .array(
        z.object({
          title: z.string(),
          summary: z.string(),
          detail: z.array(z.string()).min(1),
        }),
      )
      .min(1),
  }),
});

const skills = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/about-skills' }),
  schema: z.object({
    intro: z.string(),
    items: z.array(
      z.object({
        name: z.string(),
        summary: z.string(),
        detail: z.string(),
        icon: z.enum(['code', 'cad', 'fabrication', 'instrumentation', 'lab', 'coursework']),
      }),
    ),
  }),
});

// `image`: portada real (opcional). Sin ella se muestra la portada tipográfica.
const cover = (image: ImageFunction) => ({
  title: z.string(),
  variant: z.enum(['blue', 'yellow', 'pink', 'gray', 'blush']),
  motif: z.enum(['circle', 'stripes', 'dots', 'diagonal', 'arc']),
  image: image().optional(),
});

const right = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/about-right' }),
  schema: ({ image }) => z.object({
    intro: z.string(),
    albums: z.array(z.object({ ...cover(image), artist: z.string(), lang: z.string().optional() })),
    books: z.array(
      z.object({
        ...cover(image),
        fullTitle: z.string().optional(),
        author: z.string(),
        lang: z.string().optional(),
      }),
    ),
    instruments: z.array(
      z.object({
        name: z.string(),
        icon: z.enum([
          'guitar',
          'vihuela',
          'guitarron',
          'vocals',
          'drums',
          'cajon',
          'acousticBass',
          'electricBass',
          'electricGuitar',
          'piano',
          'harmonica',
          'ukulele',
          'jarana',
          'marimba',
        ]),
        lang: z.string().optional(),
        mariachi: z.boolean().optional(),
      }),
    ),
    instrumentsNote: z.string(),
    languages: z.array(z.object({ name: z.string(), level: z.string() })),
    write: z.object({ text: z.string() }),
  }),
});

const cvEntry = z.object({
  title: z.string(),
  place: z.string(),
  location: z.string(),
  dates: z.string(),
  summary: z.string(),
  // Slugs de proyectos relacionados (/projects/<slug>)
  projects: z.array(z.string()),
});

const experience = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/experience' }),
  schema: z.object({
    intro: z.string(),
    experience: z.array(cvEntry).min(1),
    education: z.array(cvEntry).min(1),
  }),
});

const ecriture = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/ecriture' }),
  schema: ({ image }) =>
    z.object({
      items: z.array(
        z.object({
          slug: z.string(),
          type: z.string(),
          title: z.string(),
          lang: z.string(),
          course: z.string().optional(),
          date: z.string().optional(),
          description: z.string(),
          pdf: z.string().regex(/^\/escritos\/[a-z0-9-]+\.pdf$/),
          cover: image(),
          coverAlt: z.string(),
          pages: z.number(),
        }),
      ),
    }),
});

const projects = defineCollection({
  // Un archivo por idioma y proyecto: src/content/projects/<locale>/<slug>.md
  loader: glob({ pattern: '*/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      group: z.enum(['research', 'engineering', 'professional']),
      order: z.number(),
      dates: z.string(),
      role: z.string(),
      org: z.string().optional(),
      summary: z.string(),
      tags: z.array(z.string()),
      cover: image(),
      coverAlt: z.string(),
      // Ruta pública de un .glb (visor 3D); opcional.
      model: z.string().optional(),
      // Texto alternativo propio del modelo 3D (opcional).
      modelAlt: z.string().optional(),
      // Vista inicial del visor 3D (camera-orbit de model-viewer), p. ej. "30deg 40deg auto".
      modelOrbit: z.string().optional(),
      // true: la página del proyecto no repite la portada (sigue en la tarjeta de /projects).
      hideCoverOnPage: z.boolean().optional(),
      // Fotos extra bajo la portada (opcional): hasta 3 en fila.
      gallery: z.array(z.object({ image: image(), alt: z.string(), caption: z.string() })).optional(),
      // true: la galería son figuras técnicas (sin recorte, 2 columnas, clic = tamaño completo),
      // y va después del texto.
      galleryFigures: z.boolean().optional(),
      // Reporte en PDF (public/docs/...): botón al final del texto.
      report: z.object({ href: z.string().regex(/^\/docs\/[\w/-]+\.pdf$/), pages: z.number() }).optional(),
    }),
});

const leadership = defineCollection({
  // Un archivo por idioma y organización: src/content/leadership/<locale>/<slug>.yaml
  loader: glob({ pattern: '*/*.yaml', base: './src/content/leadership' }),
  schema: ({ image }) => {
    const photo = z.object({ image: image(), alt: z.string(), caption: z.string() });
    return z.object({
      title: z.string(),
      order: z.number(),
      role: z.string(),
      dates: z.string(),
      place: z.string(),
      summary: z.string(),
      // Enlaces externos opcionales (p. ej. prensa): { label, url }.
      links: z.array(z.object({ label: z.string(), url: z.string().url() })).optional(),
      cover: image(),
      hero: photo,
      // Fotos del carrusel de /leadership (opcional).
      carousel: z.array(photo).optional(),
      // Banda de métricas (opcional): solo cifras reales del CV.
      metrics: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
      galleries: z.array(
        z.object({ title: z.string(), text: z.string().optional(), photos: z.array(photo).min(1) }),
      ),
    });
  },
});

export const collections = {
  projects,
  leadership,
  'about-bio': bio,
  'about-research': research,
  'about-skills': skills,
  'about-right': right,
  experience,
  ecriture,
};
