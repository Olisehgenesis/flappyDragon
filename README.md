# MiniPay Mini App (FataCaster + Base)

This repository hosts a lightweight MiniPay experience that can be embedded inside **FataCaster**, exposed through the **Base** app surface, and shared as a standalone web mini app. It reuses parts of the original Flappy Dragon project but focuses on demonstrating wallet-connected UX flows across the three surfaces.

## Overview
- MiniPay surface: optimized for low-latency in-wallet rendering.
- FataCaster surface: shares the same core UI while exposing caster-specific actions.
- Base app surface: full-featured experience with debugging helpers and developer tooling.

## Tech Stack
- React + Next.js UI
- TailwindCSS styling
- Vercel/Netlify friendly build pipeline
- MiniPay + Base SDK bridges (see `lib/` for integration helpers)

## Getting Started
1. Install dependencies  
   `npm install`
2. Start the local dev server  
   `npm run dev`
3. Copy `.env.example` to `.env.local` and add SDK keys for MiniPay, FataCaster, and Base.

## Deployment
- **MiniPay**: deploy the `/miniapp` build to the MiniPay sandbox dashboard.
- **FataCaster**: register the hosted URL inside the caster dashboard with the correct callback URLs.
- **Base**: deploy the `/base` build to a static host and register it with the Base developer portal.

## Credits
- Original Flappy Dragon artwork and gameplay by the upstream project (`assets/`).
- Modifications and MiniPay/FataCaster/Base integrations by this repo’s contributors.
