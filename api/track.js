import { countEvent } from './_lib/store.js';
import { checkRateLimit, getClientIp, getCorsHeaders, toResponse } from './_lib/http.js';

// Counts one click the page reports (src/track.js): a link out of the site,
// the email link, the resume PDF. Page views are Vercel Web Analytics' job;
// this is only what they can't see. Kept in api/_lib/store.js, read on /insights.
//
// POST { "name": "out:motioncraft-bpm.com" } → 204. Names are checked against
// a fixed shape, so the counts can't be filled with junk.
const NAME = /^(email|resume-pdf|out:[a-z0-9.-]{1,60})$/;

async function handle(request) {
    const headers = getCorsHeaders(request);
    if (request.method === 'OPTIONS') return { status: 204, headers };

    const clientIp = getClientIp(request)
        || (process.env.NODE_ENV !== 'production' ? '127.0.0.1' : null);
    if (!clientIp) return { status: 400, headers, jsonBody: { error: 'Unable to identify client.' } };
    if (!checkRateLimit(`track:${clientIp}`, { limit: 30, windowMs: 2 * 60 * 1000 }).allowed) {
        return { status: 429, headers };
    }

    // sendBeacon posts text/plain, so the body is read as text.
    const body = await request.text().then((t) => JSON.parse(t)).catch(() => ({}));
    const name = typeof body?.name === 'string' ? body.name.toLowerCase() : '';
    if (!NAME.test(name)) return { status: 400, headers, jsonBody: { error: 'Unknown event.' } };

    await countEvent(name, typeof body?.visit === 'string' ? body.visit : null);
    return { status: 204, headers };
}

export async function POST(request) {
    return toResponse(await handle(request));
}

export async function OPTIONS(request) {
    return toResponse(await handle(request));
}
