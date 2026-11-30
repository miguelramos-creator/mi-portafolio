import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Un archivo por idioma en cada colección (en.json; luego es.json, fr.json).
const bio = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/about-bio' }),
  schema: z.object({ paragraphs: z.array(z.string()).min(1) }),
});

const research = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/about-research' }),
  schema: z.object({ items: z.array(z.string()).min(1) }),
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

export const collections = { 'about-bio': bio, 'about-research': research, 'about-skills': skills };
