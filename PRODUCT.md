# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Primary: viewers who find Green Roamer through search, social links or word of mouth and want to see the adventures before committing to the YouTube channel. Many read Sinhala first (most video titles are Sinhala or Sinhala/English); others are English-speaking travellers interested in Sri Lanka and Europe.
- Secondary: people who want to contact the creator, give feedback, or support the channel.

## Product Purpose

A showcase and portal for the Green Roamer YouTube channel: hiking and travel documentaries across Sri Lanka and Europe (Italy, Switzerland and others). Success means a visitor watches an adventure and subscribes on YouTube. Each film has its own page here with the YouTube player embedded, so visitors can watch without leaving; plays still count on YouTube, and subscribing happens there.

## Positioning

First-hand hiking and travel films that pair Sri Lanka's trails, waterfalls, villages and heritage sites with Europe's mountains and towns, told largely in Sinhala by the people walking the route.

## Operating Context

- Video and channel data: `data/green-roamer-data.ts` is a saved snapshot of the channel (84 long videos and shorts, latest upload 2025-06-17). Live numbers will come from the YouTube Data API with a cached, server-throttled refresh, falling back to the snapshot (labelled with its date) when no API key is set.
- Destinations are derived from each video's location hints (`lib/destinations-utils.ts`).
- Channels: YouTube `@GreenRoamer` (primary), Facebook, TikTok.

## Capabilities and Constraints

- Next.js 15 App Router on Vercel; Tailwind; existing dependencies include framer-motion, gsap, lenis, three, mapbox-gl.
- Contact, feedback, support and newsletter-style messages are sent by opening WhatsApp (`+94 76 272 2174`) with a message prefilled from the form inputs. There is no form backend.
- Donations are not open. The donate page stays and states that plainly; no prices are charged or simulated.
- Only real numbers may be shown: live YouTube figures or the dated snapshot. Never invented counts.
- Scope of this redesign: the public site plus the public `/developer` profile. The gated admin console is out of scope.
- Text must render Sinhala script correctly everywhere titles or descriptions appear.

## Brand Commitments

- Name: Green Roamer.
- Logo: the backpacker-and-sun mark with the "GREEN / Roamer" wordmark stays.
- Colours, type and layout are open to change.

## Evidence on Hand

- Real: channel snapshot (8,270 subscribers, 168,889 views, 83 videos at snapshot time), video titles, descriptions and YouTube thumbnails, social links, logo.
- Absent, must not be fabricated: testimonials, team photos, community-size claims, distance-travelled claims, donation history, feedback from named users.

## Product Principles

1. Every path leads to watching an adventure, then subscribing on YouTube.
2. Show only what is true: real numbers with their date, real videos, real channels.
3. Honest flows: no fake success states, fake urgency, nagging or hidden "no".
4. Sinhala and English readers are equal citizens.
5. Fast on a phone over a mobile connection; motion serves orientation, never blocks content.

## Accessibility & Inclusion

WCAG 2.2 AA. Respect `prefers-reduced-motion`. Sinhala script support required.
