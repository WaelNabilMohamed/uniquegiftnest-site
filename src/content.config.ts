import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    category: z.string(),
    affiliate_url: z.string().url(),
    image: z.string(),
    gallery: z.array(z.string()).default([]),
    description: z.string(),
    featured: z.boolean().default(false),
    seo_title: z.string().optional(),
    seo_description: z.string().optional(),
    seo_keywords: z.array(z.string()).optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    pubDate: z.coerce.date(),
    image: z.string().optional(),
    description: z.string(),
    category: z.string(),
    seo_title: z.string().optional(),
    seo_description: z.string().optional(),
  }),
});

const pageSection = z.object({
  type: z.enum(['hero', 'category_grid', 'featured_products', 'text', 'call_to_action']),
  eyebrow: z.string().optional(),
  heading: z.string().optional(),
  text: z.string().optional(),
  image: z.string().optional(),
  button_label: z.string().optional(),
  button_url: z.string().optional(),
  cards: z.array(z.object({
    title: z.string(),
    text: z.string().optional(),
    url: z.string(),
    image: z.string().optional(),
  })).optional(),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    seo_title: z.string().optional(),
    seo_description: z.string().optional(),
    sections: z.array(pageSection).optional(),
  }),
});

export const collections = { products, blog, pages };