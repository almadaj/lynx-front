import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';

/**
 * Placeholder definido em `ngCspNonce` no index.html. O build copia esse valor para o atributo
 * `nonce` de todos os <script>/<style>, e cada resposta HTML o troca por um nonce novo.
 */
const CSP_NONCE_PLACEHOLDER = '__PLOOMI_CSP_NONCE__';
const VITE_CLIENT_SCRIPT = '<script type="module" src="/@vite/client">';

function buildContentSecurityPolicy(nonce: string): string {
  return [
    // Só executa scripts com o nonce desta resposta; 'strict-dynamic' libera os chunks
    // carregados por eles (lazy loading). style-src fica de fora por causa do Angular Material.
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ');
}

/**
 * Troca o placeholder pelo nonce nas respostas HTML. O HTML passa a ser único por requisição,
 * então não pode ser reaproveitado por cache ou ETag.
 */
async function applyCspNonce(response: Response, nonce: string): Promise<Response> {
  if (!response.headers.get('content-type')?.includes('text/html')) {
    return response;
  }

  // Tags que o build não marca com nonce e seriam bloqueadas por 'strict-dynamic':
  // os <link rel="modulepreload"> e, só no `ng serve`, o cliente do Vite (live reload).
  const html = (await response.text())
    .replaceAll(CSP_NONCE_PLACEHOLDER, nonce)
    .replaceAll('<link rel="modulepreload"', `<link rel="modulepreload" nonce="${nonce}"`)
    .replace(VITE_CLIENT_SCRIPT, VITE_CLIENT_SCRIPT.replace('<script', `<script nonce="${nonce}"`));
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('cache-control', 'no-store');

  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

app.disable('x-powered-by');

/**
 * Security headers applied to every response (static files and rendered pages).
 * Each request gets its own CSP nonce, which is injected into the HTML by applyCspNonce.
 */
app.use((_req, res, next) => {
  const nonce = randomBytes(16).toString('base64');
  res.locals['cspNonce'] = nonce;

  res.setHeader('Content-Security-Policy', buildContentSecurityPolicy(nonce));
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? applyCspNonce(response, res.locals['cspNonce']) : null,
    )
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
