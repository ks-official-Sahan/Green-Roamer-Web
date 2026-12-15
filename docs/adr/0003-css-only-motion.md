# ADR-0003: CSS-only motion, no animation library on the public site

**Date**: 2026-12-15
**Status**: accepted
**Deciders**: Sahan Sachintha, Claude (redesign/ui-ux-overhaul)

## Context

The owner's brief asks for spring motion, interruptible transitions, feedback within 100 ms and completion within 300 ms, a push side menu, a sun-to-moon toggle, large titles that shrink into the top bar, rolling numbers and cascading lists. The old site shipped GSAP, Lenis and framer-motion for effects of this kind.

## Decision

Public motion is CSS only: a spring curve as a `linear()` easing token (`--ease-spring`), duration tokens capped at 300 ms for state changes, CSS transitions (which are interruptible by nature), scroll-driven animations (`animation-timeline: scroll(root)`) behind `@supports`, `::details-content` with `interpolate-size` for accordions, and one `prefers-reduced-motion` block. The postmark draw-on and rolling numbers are one-shot reveals, exempt from the cap.

## Alternatives Considered

### Alternative 1: framer-motion / motion
- **Pros**: true physics springs, layout animations.
- **Cons**: roughly 30–50 kB of client JS; forces client components.
- **Why not**: every required effect is reachable in CSS on current browsers.

## Consequences

### Positive
- No motion JavaScript; animations run off the main thread where the browser allows.

### Negative
- Browsers without scroll-driven animations (Firefox at time of writing) show static titles.
- `linear()` springs are fixed curves and do not carry velocity from a gesture.

### Risks
- Drag and fling gestures would need JS later; add a library only then.
