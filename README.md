# NovaTech

Aplicación web de **NovaTech** preparada para ejecutarse y desplegarse en **Cloudflare Workers** + **Cloudflare Workers Builds**, usando **Vite**, **TypeScript**, **Hono** y **Cloudflare Static Assets**.

## Estructura del proyecto

- `index.html`: página principal de NovaTech (Servicios, Propuesta de Valor, Recorrido, Equipo y Contacto).
- `public/`: archivos estáticos servidos directamente desde el edge de Cloudflare (`css/`, `assets/img/`, `assets/favicon.ico`, `robots.txt`).
- `src/client/main.ts`: scripts del cliente (navegación, ScrollSpy y envío asíncrono del formulario de contacto).
- `src/worker/index.ts`: Cloudflare Worker construido con [Hono](https://hono.dev/) (`GET /api/health`, `POST /api/contact`).
- `wrangler.jsonc`: configuración del Worker, assets estáticos y `run_worker_first: ["/api/*"]`.
- `vite.config.ts`: configuración de Vite con `@cloudflare/vite-plugin`.

## Desarrollo local

Requisitos: Node.js 20+ y npm.

```bash
npm install
npm run dev
```

Otros comandos útiles:

- `npm run build`: compila el frontend y el Worker en `dist/`.
- `npm run preview`: previsualiza el build de producción en local.
- `npm run typecheck`: valida tipos de TypeScript (cliente y Worker).
- `npm run cf-typegen`: regenera `worker-configuration.d.ts` tras cambios en `wrangler.jsonc`.
- `npm run deploy`: compila y despliega manualmente con Wrangler (`npx wrangler login` previo).

## Despliegue automático con Cloudflare Workers Builds

1. En el dashboard de Cloudflare, ve a **Compute (Workers) → Workers & Pages → Create → Import a repository**.
2. Conecta este repositorio de GitHub.
3. Configura el builder con los siguientes valores:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Root directory:** `/` (raíz del repositorio)
4. Guarda y despliega. Cada push a `main` compilará el proyecto y desplegará el Worker junto con los assets estáticos automáticamente.
