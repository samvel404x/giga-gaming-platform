# GIGA Gaming Platform

Premium black-theme gaming SPA built with React, JavaScript, and Vite.

## Overview

GIGA is a portfolio-grade gaming platform interface with cinematic intro, game catalog, Top 100 ranking, library management, hardware configurator, companies hub, news, deals, support tickets, profile/auth simulation, favorites, settings, and local checkout flow.

The app is frontend-only. User state is persisted with `localStorage` for profile, session, library, favorites, settings, tickets, cart, and orders.

## Tech Stack

- React 19
- JavaScript
- Vite
- CSS
- lucide-react
- Steam media fallback data

## Features

- Cinematic one-time intro with CS2 video background
- Premium responsive black gaming UI
- Home carousel, animated metrics, live news, and deals panels
- Top 100 games with filters, sorting, preview panel, and detail navigation
- Library collections with animated insights and progress state
- Full game detail pages with media, reviews, requirements, and related games
- Hardware section with build configurator and product cards
- Companies hub with publisher/developer/hardware brand profiles
- News hub with article/watch modals
- Deals with cart, local confirmation-code checkout, and receipts
- Support tickets persisted locally
- Login/register/profile simulation
- Favorites full page and quick drawer
- Settings for theme, accent, motion, cursor, autoplay, notifications, language, and data reset

## Run Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Optional preview:

```bash
npm run preview
```

## Data

Game and media data is stored locally in `src/data` with generated Steam media fallbacks in `src/data/generated`.

To refresh Steam media:

```bash
npm run fetch:steam-media
```
