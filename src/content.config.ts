import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Skema ini harus sama dengan keystatic.config.ts. Build gagal bila ada isian yang salah.
const vis = z.enum(['public', 'hidden']).default('public');
const date = z.coerce.date();
const optDate = z.coerce.date().nullish();
const str = z.string().nullish().transform((v) => v || '');
const list = z.array(z.string()).default([]);

const yaml = (dir: string) => glob({ pattern: '**/*.yaml', base: `./src/content/${dir}` });

export const collections = {
  fpv: defineCollection({
    loader: yaml('fpv'),
    schema: z.object({
      callsign: z.string(),
      headline: z.string(),
      intro: z.string(),
      certification: z.object({ title: z.string(), issuer: z.string(), issued: date, validUntil: optDate, note: str }),
      results: z.array(
        z.object({
          event: z.string(),
          date,
          placings: list,
          note: str,
          sources: z.array(z.object({ outlet: z.string(), href: z.string().url() })).default([]),
        }),
      ).default([]),
      spotlights: z.array(z.object({ title: z.string(), date, what: z.string(), href: z.string().url() })).default([]),
      judging: z.array(z.object({ role: z.string(), event: z.string(), year: z.number(), what: z.string() })).default([]),
      shoots: z.array(
        z.object({ title: z.string(), client: str, date, venue: str, rig: str, youtubeId: z.string().regex(/^[\w-]{11}$/) }),
      ).default([]),
      gear: z.array(z.object({ name: z.string(), useCase: z.string(), camera: z.string(), output: z.string() })).default([]),
      sponsors: z.array(z.object({ name: z.string(), what: z.string(), start: date, end: optDate })).default([]),
    }),
  }),
  profile: defineCollection({
    loader: yaml('profile'),
    schema: z.object({
      name: z.string(),
      fullName: z.string(),
      role: z.string(),
      unit: z.string(),
      company: z.string(),
      city: z.string(),
      headline: z.string(),
      lede: z.string(),
      about: list,
      openTo: z.string(),
      languages: str,
      links: z.array(z.object({ label: z.string(), href: z.string().url(), note: str })).default([]),
      skills: z.array(z.object({ group: z.string(), items: list })).default([]),
      designOutput: z.array(z.object({ n: z.string(), what: z.string() })).default([]),
    }),
  }),
  experience: defineCollection({
    loader: yaml('experience'),
    schema: z.object({
      title: z.string(),
      org: z.string(),
      orgNote: str,
      kind: z.enum(['job', 'education']),
      lane: z.enum(['study', 'design', 'pmo']),
      employment: str,
      railLabel: str,
      railOrg: str,
      start: date,
      end: optDate,
      bullets: list,
      visibility: vis,
    }),
  }),
  organizations: defineCollection({
    loader: yaml('organizations'),
    schema: z.object({ title: z.string(), org: z.string(), start: date, end: optDate, visibility: vis }),
  }),
  projects: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
    schema: z.object({
      title: z.string(),
      subtitle: str,
      role: str,
      client: str,
      team: str,
      year: z.number(),
      objective: str,
      tools: list,
      tags: list,
      award: str,
      featured: z.boolean().default(false),
      order: z.number().default(10),
      cover: str,
      visibility: vis,
    }),
  }),
  designWorks: defineCollection({
    loader: yaml('design-works'),
    schema: z.object({
      title: z.string(),
      client: str,
      role: str,
      date: optDate,
      year: z.number().nullish(),
      objective: str,
      tools: list,
      tags: list,
      link: str,
      cover: str,
      visibility: vis,
    }),
  }),
  exercises: defineCollection({
    loader: yaml('exercises'),
    schema: z.object({
      title: z.string(),
      client: str,
      role: str,
      team: str,
      start: optDate,
      end: optDate,
      objective: str,
      result: str,
      tools: list,
      tags: list,
      link: str,
      cover: str,
      gallery: list,
      visibility: vis,
    }),
  }),
  artworks: defineCollection({
    loader: yaml('artworks'),
    schema: z.object({ title: z.string(), date: optDate, tools: list, note: str, cover: str, steps: list, visibility: vis }),
  }),
  recognitions: defineCollection({
    loader: yaml('recognitions'),
    schema: z.object({
      title: z.string(),
      event: z.string(),
      date: optDate,
      dateLabel: str,
      railShort: str,
      detail: str,
      proof: str,
      visibility: vis,
    }),
  }),
  certifications: defineCollection({
    loader: yaml('certifications'),
    schema: z.object({
      title: z.string(),
      issuer: z.string(),
      issued: optDate,
      expires: optDate,
      credentialId: str,
      visibility: vis,
    }),
  }),
};
