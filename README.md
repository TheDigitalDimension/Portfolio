# The Digital Dimension

A multi-page digital agency and web development studio website built with HTML5, CSS3, vanilla JavaScript, JSON content, and Vite. Phase 01 establishes the architecture and foundation without implementing the final visual design or 3D experience.

## Technology

- HTML5 and semantic markup
- CSS3 with centralized design tokens
- Vanilla JavaScript ES modules
- JSON content files
- Vite for development and production builds
- Three.js integration modules reserved for future phases

No React, server framework, CSS framework, jQuery, or backend technology is included.

## Structure

```text
index.html
about/
services/
projects/
  index.html
  detail/index.html
creative-websites/
pricing/
contact/
assets/
css/
js/
  core/
  components/
  pages/
  modules/
  three/
data/
```

## Setup

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite.

## Commands

```powershell
npm run dev
npm run build
npm run preview
```

The production files are written to `dist/`. The build includes all page entry points configured in `vite.config.js`.

## Content

Editable content belongs in `data/*.json`. The loader in `js/core/data-loader.js` provides caching and clear errors for missing or invalid files.

```js
import { loadJSON } from './core/data-loader.js';

const siteData = await loadJSON('site.json');
```

Use `loadMultipleJSON()` for a set of independent files. Required content should prevent dependent initialization; optional content should fail independently.

## Adding a Page

1. Create a directory and `index.html` entry point.
2. Add the entry to the `rollupOptions.input` object in `vite.config.js`.
3. Add matching route metadata in `js/core/router.js`.
4. Add page-specific JSON or styles when needed.
5. Keep shared initialization in `js/main.js` and page behavior in `js/pages/`.

## Adding JSON Content

Create valid JSON in `data/` using descriptive camelCase properties and unique IDs. Load it through `loadJSON()` or `loadMultipleJSON()` rather than hardcoding content in HTML or JavaScript.

## Design System Preview

Phase 02 provides an internal preview at `/design-system/`. It is not included in the main navigation and demonstrates tokens, components, surfaces, and motion. It can be retained for future design QA or removed without affecting the agency pages.

## Assets

Use lowercase, hyphen-separated filenames. Put photographs and illustrations in `assets/images/`, icons in `assets/icons/`, 3D models in `assets/models/`, and fonts in `assets/fonts/`. Prefer WebP or AVIF for raster images and GLB for Three.js models.

### Phase 02 assets

Approved DD logo files and local Space Grotesk/Inter font files were not present in the workspace. Logo paths remain `null` in `data/site.json` and should not be replaced with generated text or redesigns. Once supplied, use `logo-primary.svg`, `logo-dark.svg`, `logo-light.svg`, `logo-monogram.svg`, `logo-monochrome.svg`, and `favicon.svg` in `assets/images/logo/`.

## Global Components

Phase 03 mounts shared header, footer, scroll progress, back-to-top, WhatsApp, and page-loader components through `js/main.js`. Header and footer navigation are loaded from JSON. Mobile menu behavior includes Escape handling, focus restoration, scroll locking, and desktop cleanup.

Reusable component factories are available in `js/components/section-heading.js` and `js/components/cta-section.js`. The CTA defaults are stored in `profile.json`; contact and availability options are stored in `data/contact.json`.

## Phase 04 3D Engine

The modular Three.js engine is available from `js/three/index.js`. Use `createScene()` only for pages or containers that require 3D. The design preview initializes the abstract `digital-dimensions` scene; the `developer-workspace` scene remains disabled until a real GLB asset is supplied.

Scene configuration belongs in `data/three-scenes.json`. The engine provides lazy visibility pausing, responsive resize handling, device profiles, reduced-motion support, GLB/GLTF loading, particle effects, and resource disposal. Missing models and WebGL failures use the container's CSS fallback rather than blocking page content.

## Phase 05 Homepage

The homepage is initialized only for `index.html` through `js/pages/homepage.js`. Its maintainable section content is stored in `data/homepage.json`, while services, projects, process, skills, testimonials and creative categories are loaded from their existing JSON files.

The homepage uses the abstract digital-dimensions Three.js scene as a visual fallback until the approved developer-workspace GLB model is supplied. Project and testimonial sections remain omitted when their JSON collections are empty.

## Services Page

The Services page is initialized only for `services/index.html` through `js/pages/services.js`. Primary services, process steps, strengths, pricing visibility, and inquiry URLs are loaded from JSON. Service CTAs pass `?service=<slug>` to the Contact page. FAQ content is loaded from `data/faqs.json` and implemented as a keyboard-accessible accordion.

## About Page

The About page is initialized only for `about/index.html` through `js/pages/about.js`. Its identity, mission, story, values, philosophy, founder, and journey content is loaded from dedicated JSON files. Founder and journey sections remain omitted until verified information and optional imagery are supplied.

## Project Detail Pages

Project detail rendering is centralized in `js/projects/project-renderer.js` and resolved through `js/projects/project-router.js` plus `js/projects/project-loader.js`. Cards link to `/projects/<slug>/`; the Vite plugin in `vite.project-pages.js` serves dedicated slug pages during development and emits static `projects/<slug>/index.html` pages during production.

Related projects, SEO metadata, galleries, live/repository links, optional challenge/solution content, features, technologies, highlights, and inquiry CTAs all come from `data/projects.json`. Missing optional fields are hidden.

## Projects Portfolio

The Projects page is initialized only for `projects/index.html`, and project detail rendering uses `projects/detail/index.html`. Both consume `data/projects.json` dynamically; adding or hiding projects requires no page-code changes. The portfolio supports category filters, search, featured projects, Load More, and a reusable keyboard-accessible lightbox.

Project detail URLs use `?project=<slug>` on the existing static detail entry point. This keeps the project template compatible with static hosting without server rewrites.

## Creative Websites Showcase

The Creative Websites page is initialized only for `creative-websites/index.html` through `js/pages/creative-websites.js`. Wedding, birthday and anniversary categories, showcases, themes, personalization features and packages are loaded from dedicated JSON files. Theme filtering and preview modals are keyboard accessible, and package/theme CTAs pass `service`, `theme` and `package` parameters to the Contact route.

The Contact route exposes received inquiry parameters through `main.dataset` and dispatches a `creative-inquiry-change` event for future or existing form fields.

## Pricing Page

The Pricing page is initialized only for `pricing/index.html` through `js/pages/pricing.js`. All business packages, creative packages, add-ons, delivery labels, comparison fields and FAQs come from `data/pricing.json`. Package prices remain unconfigured until verified PKR values are supplied, and package CTAs pass `service` and `package` parameters to the Contact route.

## Contact & Inquiry System

The Contact page is initialized only for `contact/index.html` through `js/pages/contact.js`. It provides separate business and creative inquiry forms, accessible validation, URL parameter prefill, and WhatsApp message generation.

WhatsApp submission is the only enabled submission method. It remains unavailable until `data/contact.json` receives a valid agency WhatsApp number. The external form endpoint is disabled because no service endpoint or credentials were supplied. The system never claims that an inquiry was sent or stored; customers review and send the generated WhatsApp message themselves.

## Motion & Interaction System

Phase 13 adds a centralized motion architecture under `js/motion/`. It loads `data/animations.json` motion settings, uses Intersection Observer reveal behavior, respects reduced-motion preferences, and provides optional text, cursor, magnetic, tilt, parallax, gradient, and page-transition modules.

Custom cursor and page transitions are disabled by default to preserve usability and MPA navigation. Magnetic CTAs, card tilt, parallax, and animated gradients are limited to fine-pointer desktop devices and are inactive under reduced motion.

## Phase 14 Responsive Optimization

Responsive gutters, small-mobile typography, coarse-pointer behavior, touch targets, mobile menu overflow and 3D low-performance profile handling have been centralized across the existing shared CSS and JavaScript. Page-specific modules use dynamic imports to avoid loading unrelated page code globally.

Browser, Lighthouse and physical-device testing could not be completed because Node.js/npm remains unavailable in the current environment. There are no supplied raster assets or real viewport measurements to claim as audited performance scores.

## SEO and Launch Validation

The project includes reusable metadata and structured-data modules under `js/seo/`. `vite.production-seo.js` generates project-aware sitemap and robots output when `data/site.json` contains a verified `websiteUrl`.

Run `npm run validate` after Node.js is available for source checks. Run `npm run build` and `npm run preview` before live deployment. A real production domain, approved branding assets, agency contact details, WhatsApp number, social URLs, and verified sitemap domain are still required for public launch.

## Coding Standards

- Use semantic, accessible HTML.
- Use CSS custom properties from `css/variables.css` for shared values.
- Use ES modules and native browser APIs.
- Use kebab-case for files and CSS classes.
- Use camelCase for JavaScript variables, functions, and JSON properties.
- Keep technical errors out of visitor-facing fallback states.

## Static Hosting

The project uses MPA navigation and requires no backend or SPA route rewrites. Source pages can be previewed with VS Code Live Preview from the workspace root or with `npm run dev`. Route links and assets honor the deployment base path, including GitHub Pages project sites such as `/Portfolio/`. Build the site and upload the contents of `dist/` to the host, making sure it serves the generated `data/` files and nested `index.html` files.
