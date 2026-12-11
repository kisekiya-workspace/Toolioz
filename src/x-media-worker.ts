import { handleMedia } from './lib/x-media-server';

export default {
  fetch(request: Request, env: { ASSETS: { fetch(request: Request): Promise<Response> } }) {
    if (new URL(request.url).pathname === '/api/x-media') return handleMedia(request);
    return env.ASSETS.fetch(request);
  },
};
