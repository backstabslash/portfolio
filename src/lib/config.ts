import { z } from 'zod';

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a hex color like #10b981');

const themePalette = z.object({
  bg: hexColor,
  bgSecondary: hexColor,
  card: hexColor,
  cardHover: hexColor,
  border: hexColor,
  borderHover: hexColor,
  text: hexColor,
  textSecondary: hexColor,
  textTertiary: hexColor,
  accent: hexColor,
  accentFill: hexColor,
  onAccentFill: hexColor,
  moss: hexColor,
});

const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  image: z.string().min(1),
  imageLight: z.string().min(1).optional(),
  tech: z.array(z.string()).min(1),
  github: z.string().url(),
  url: z.string().url().optional(),
  stars: z.number().int().nonnegative().optional(),
  liveStars: z.boolean().optional(),
  awesomeList: z.string().min(1).optional(),
});

const projectTeaserSchema = z.object({
  label: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  prompt: z.string().min(1),
  output: z.string().min(1),
  tech: z.array(z.string()).min(1),
  github: z.string().url(),
});

const workSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  tag: z.string().min(1),
});

const skillSchema = z.object({
  label: z.string().min(1),
  items: z.string().min(1),
});

const line = z.string().min(1);

const settingLines = z.object({
  replicas: line,
  stones: line,
  eyes: line,
  visible: line,
  gravity: line,
  upright: line,
});

const penguinSchema = z.object({
  button: z.object({ closed: line, open: line, touched: line }),
  opened: line,
  reset: line,
  changes: settingLines,
  undone: settingLines,
  status: z.object({
    untouched: line,
    changed: z.array(line).length(6, 'One line per number of changed settings'),
    restored: line,
  }),
});

export const siteConfigSchema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  headline: z.string().min(1),
  intro: z.string().min(1),
  bio: z.string().min(1),
  profileImage: z.string().min(1),
  ogImage: z
    .object({
      path: z.string().regex(/^\/\S+$/, 'Must be a site path'),
      alt: z.string().min(1),
    })
    .optional(),
  email: z.string().email(),
  links: z.object({
    github: z.string().url(),
    linkedin: z.string().url(),
    resume: z.union([
      z.string().url(),
      z.string().regex(/^\/\S+$/, 'Must be a URL or a site path'),
    ]),
  }),
  about: z.object({
    headline: z.string().min(1).optional(),
    image: z.string().min(1),
    text: z.string().min(1),
    links: z.record(z.string().min(1), z.string().url()).optional(),
  }),
  skills: z.array(skillSchema).min(1),
  headings: z.object({ work: line, projects: line }),
  projects: z.array(projectSchema).min(1),
  projectTeaser: projectTeaserSchema.optional(),
  work: z.array(workSchema).min(1),
  contact: z.object({
    heading: z.string().min(1),
    description: z.string().min(1),
  }),
  notFound: z.object({
    heading: line,
    text: line,
    button: line,
    image: line,
    imageLight: line,
    imageAlt: line,
  }),
  penguin: penguinSchema,
  theme: z.object({
    dark: themePalette,
    light: themePalette,
  }),
});

export type SiteConfig = z.infer<typeof siteConfigSchema>;

export function defineConfig(config: SiteConfig): SiteConfig {
  return siteConfigSchema.parse(config);
}
