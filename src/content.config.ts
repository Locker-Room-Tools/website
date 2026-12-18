import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const url = z.url({ protocol: /^https$/ });

const products = defineCollection({
  loader: glob({ base: './src/content/products', pattern: '*.yaml' }),
  schema: z
    .strictObject({
      name: text,
      category: text,
      description: text,
      experimental: z.boolean().default(false),
      website: url.optional(),
      docs: url.optional(),
      github: url.optional(),
      showcase: z
        .strictObject({
          district: z.number().int().min(1).max(4),
          summary: text,
          title: text,
          language: z.enum(['python', 'yaml', 'text']).default('text'),
          code: text,
          question: text,
          answer: text,
        })
        .optional(),
    })
    .refine((p) => p.website || p.docs || p.github || p.showcase, {
      message: 'Provide a public link or an in-use example.',
    }),
});

export const collections = { products };
