# Portfolio

Config-driven Astro 6 static site with a WebGL penguin, dark/light theming, and k8s deployment.

## Stack

Astro 6, TypeScript, Zod, Vitest, Playwright, ESLint, Prettier, Docker (nginx), k3s + Traefik, GitHub Actions

## Structure

```
site.config.ts         # All personal content - the only file most changes touch
src/lib/config.ts      # Zod schema validating site.config.ts
src/lib/images.ts      # Resolves '/images/foo.jpg' strings to src/assets imports
src/assets/images/     # Source images (optimized at build via astro:assets)
src/layouts/           # Base HTML shell, theme CSS vars generation
src/components/        # Nav, Hero, About, Projects, Work, Contact, Footer, Cairn, Penguin, PenguinPanel
src/penguin/           # Penguin model, shaders, renderer and controls, inlined by Penguin.astro
src/styles/global.css  # Reset, typography, shared classes
public/                # Static passthrough (favicon, fonts, robots.txt)
k8s/                   # Deployment, Service, IngressRoute manifests
```

## Commands

```bash
npm run dev          # Dev server at localhost:4321
npm run build        # Production build to dist/
npm run lint         # ESLint + Prettier check
npm run lint:fix     # Auto-fix lint issues
npm run test         # Unit tests (Vitest)
npm run test:e2e     # E2E smoke tests (Playwright)
```

## Verification

IMPORTANT: Run before any commit:

```bash
npm run lint && npm run test && npm run build
```

## Conventions

- All personal content goes in `site.config.ts`, not hardcoded in components
- Components read from the config object - don't pass config values as props through multiple layers
- CSS theming uses custom properties generated from `site.config.ts` theme values at build time
- The penguin is vanilla WebGL2. `Penguin.astro` joins `src/penguin/*.js` into one inline script, so those files share a scope and have no imports. Its colours come from the theme's CSS variables
- Don't add runtime JS frameworks - Astro ships zero JS by default (except inline scripts)
- Images: drop files in `src/assets/images/`, reference as `/images/foo.jpg` strings in `site.config.ts`. Components use `<Image />` from `astro:assets` with `resolveImage()` from `src/lib/images.ts`. The `/images/` prefix is virtual - mapped by the resolver at build time.
- Use semantic headings (h1 -> h2 -> h3) for structure; visual size comes from class-based CSS, not tag defaults

## Don't

- Don't hardcode personal info in .astro files - put it in `site.config.ts` instead
- Don't add npm packages for things CSS can handle (animations, theming, layout)
- Don't modify k8s manifests without checking the deploy workflow in `.github/workflows/deploy.yml`
