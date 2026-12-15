# ADR-0001: Server-first public site in an `(site)` route group

**Date**: 2026-12-15
**Status**: accepted
**Deciders**: Sahan Sachintha, Claude (redesign/ui-ux-overhaul)

## Context

The root layout was one large client component (`app/client.tsx`) that wrapped every route, admin included, in the public navbar, smooth-scroll (Lenis), GSAP, a scroll-progress bar and a network banner. Every page shipped that JavaScript before any content. Around 54 components were unused, and a deleted CSS import (commit 716bc65) took production down with no stylesheet.

## Decision

Public pages live in `app/(site)/` with their own server layout (header, footer, skip link). The root `app/layout.tsx` is a server component that only loads fonts, `globals.css`, the theme provider and the toaster. Interactivity is limited to small client islands in `components/site/` (header menu, theme switch, album filter, search, WhatsApp form, figures refresh, offline note).

## Alternatives Considered

### Alternative 1: Keep the client root layout and trim it
- **Pros**: smaller diff.
- **Cons**: admin keeps inheriting public chrome; every route stays client-rendered.
- **Why not**: the cost was structural, not in any one component.

### Alternative 2: Separate apps for admin and public
- **Pros**: hard isolation.
- **Cons**: two deployments, duplicated tokens.
- **Why not**: a route group gives the same separation inside one app.

## Consequences

### Positive
- Home first load is about 124 kB; pages render as HTML and revalidate hourly.
- Admin no longer renders the public navbar.
- gsap, lenis, three, mapbox-gl, vue and @nuxt/kit are removed.

### Negative
- Admin still uses framer-motion and its old components; it is not part of this redesign.

### Risks
- A future page placed outside `(site)` silently loses the header and footer. Mitigation: public routes go in `app/(site)/`.
