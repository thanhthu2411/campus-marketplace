import type { RequestHandler } from './$types';
import swaggerScript from 'swagger-ui-dist/swagger-ui-bundle.js?raw';
import swaggerStyles from 'swagger-ui-dist/swagger-ui.css?raw';

export const GET: RequestHandler = ({ params }) => {
  switch (params.asset) {
    case 'swagger-ui-bundle.js':
      return new Response(swaggerScript, {
        headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
      });
    case 'swagger-ui.css':
      return new Response(swaggerStyles, {
        headers: { 'Content-Type': 'text/css; charset=utf-8' },
      });
    default:
      return new Response('Not found', { status: 404 });
  }
};
