# NovaTech

Corporate web application built with TypeScript, Vite, and Hono, engineered to run on Cloudflare Workers with Static Assets and edge email delivery.

[![GitHub Stars](https://img.shields.io/github/stars/reptilAndaluz/NovaTech?style=for-the-badge&logo=github&label=Stars)](https://github.com/reptilAndaluz/NovaTech/stargazers) [![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE) [![TypeScript](https://img.shields.io/badge/TypeScript-Edge-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/) [![Cloudflare Workers](https://img.shields.io/badge/Cloudflare%20Workers-Edge-F38020?style=for-the-badge&logo=cloudflareworkers&logoColor=white)](https://workers.cloudflare.com/) [![Hono](https://img.shields.io/badge/Hono-4.x-E36002?style=for-the-badge&logo=hono&logoColor=white)](https://hono.dev/) [![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

## Features

- Corporate frontend ([`index.html`](index.html), `public/`, and [`src/client/main.ts`](src/client/main.ts)) with navigation, ScrollSpy, and asynchronous contact form submission.
- Edge API built with Hono ([`src/worker/index.ts`](src/worker/index.ts)) exposing `GET /api/health` and `POST /api/contact` (`/contacto`) endpoints.
- Server-side input validation, HTML escaping, and contact email dispatch via Cloudflare Email Sending (`EMAIL` binding in [`wrangler.jsonc`](wrangler.jsonc)).
- Integrated Vite + Cloudflare Vite plugin workflow serving static assets directly from the edge (`run_worker_first: ["/api/*"]`).

## Installation

### Method 1: Local Development (Recommended)

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/reptilAndaluz/NovaTech.git
   cd NovaTech
   npm install
   ```
2. Optionally copy `.dev.vars.example` to `.dev.vars` to override local Worker environment variables.
3. Start the local Vite and Cloudflare Workers development server:
   ```bash
   npm run dev
   ```

### Method 2: Deploy to Cloudflare Workers

1. Authenticate with Wrangler (`npx wrangler login`) or import the repository into **Cloudflare Workers Builds** using `npm run build` as the build command and `npx wrangler deploy` as the deploy command.
2. Bundle and deploy manually from the CLI:
   ```bash
   npm run deploy
   ```

## Usage

- `npm run build`: Compile the client bundle and Worker into `dist/`.
- `npm run preview`: Preview the production build locally.
- `npm run typecheck`: Run TypeScript type checking across client and Worker configs.
- `npm run cf-typegen`: Regenerate [`worker-configuration.d.ts`](worker-configuration.d.ts) after modifying `wrangler.jsonc`.

## Requirements

- **Node.js**: v20 or later with npm.
- **Cloudflare Account & Wrangler**: Required for edge deployment and Cloudflare Email Sending bindings.

## License

This project is licensed under the terms of the MIT License. See the [LICENSE](LICENSE) file for details.
