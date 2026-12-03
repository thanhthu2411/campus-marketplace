import type { RequestHandler } from './$types';
import spec from '../../../../openapi.yaml?raw';

export const GET: RequestHandler = () =>
  new Response(spec, {
    headers: { 'Content-Type': 'application/yaml; charset=utf-8' },
  });
