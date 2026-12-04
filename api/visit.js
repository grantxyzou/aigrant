import { visitEvent, VISIT_ID } from './_lib/store.js';
import { checkRateLimit, getClientIp, getCorsHeaders, toResponse } from './_lib/http.js';

// One step of a visit, reported by the page (src/track.js) with sendBeacon:
//   { visit, t: 'view', path, from?, utm?, returning?, screen? }   a page opened
//   { visit, t: 'time', path, ms, scroll }                         time read on it
// The first view of a visit also records where it came from and roughly where
// the visitor is (Vercel's x-vercel-ip-* headers: city, region, country). The
// IP address itself is never kept. Read on /insights (api/insights.js).

const PATH = /^\/[a-z0-9/_-]{0,80}$/i;
const HOST = /^[a-z0-9.-]{1,80}$/i;
const SHORT = /^[\w .:/+-]{1,60}$/;
// Search engines and link previews run pages too; they are not visitors.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|embedly|whatsapp|vercel-screenshot/i;

const header = (request, name) => {
    const value = request.headers.get(name);
    if (!value) return null;
    try { return decodeURIComponent(value).slice(0, 60); } catch { return value.slice(0, 60); }
};

function device(ua, screen) {
    if (/ipad|tablet/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return 'tablet';
    if (/mobi|iphone|android/i.test(ua)) return 'phone';
    if (Number.isFinite(screen) && screen < 700) return 'phone';
    return 'desktop';
}

async function handle(request) {
    const headers = getCorsHeaders(request);
    if (request.method === 'OPTIONS') return { status: 204, headers };

    const clientIp = getClientIp(request)
        || (process.env.NODE_ENV !== 'production' ? '127.0.0.1' : null);
    if (!clientIp) return { status: 400, headers };
    if (!checkRateLimit(`visit:${clientIp}`, { limit: 120, windowMs: 2 * 60 * 1000 }).allowed) {
        return { status: 429, headers };
    }

    const ua = request.headers.get('user-agent') || '';
    if (BOT.test(ua)) return { status: 204, headers };

    // sendBeacon posts text/plain, so the body is read as text.
    const body = await request.text().then((t) => JSON.parse(t)).catch(() => null);
    const id = body?.visit;
    if (!VISIT_ID.test(id || '') || !PATH.test(body?.path || '')) return { status: 400, headers };

    if (body.t === 'view') {
        const utm = body.utm && typeof body.utm === 'object' ? body.utm : {};
        const clean = (v, re) => (typeof v === 'string' && re.test(v) ? v : null);
        await visitEvent(id, { t: 'view', path: body.path }, {
            from: clean(body.from, HOST),
            utm_source: clean(utm.source, SHORT),
            utm_medium: clean(utm.medium, SHORT),
            utm_campaign: clean(utm.campaign, SHORT),
            landing: body.path,
            returning: body.returning ? 1 : 0,
            device: device(ua, Number(body.screen)),
            city: header(request, 'x-vercel-ip-city'),
            region: header(request, 'x-vercel-ip-country-region'),
            country: header(request, 'x-vercel-ip-country'),
        });
        return { status: 204, headers };
    }

    if (body.t === 'time') {
        // Time the page was actually on screen, capped at an hour per report.
        const ms = Math.round(Math.min(Math.max(Number(body.ms) || 0, 0), 60 * 60 * 1000));
        const scroll = Math.round(Math.min(Math.max(Number(body.scroll) || 0, 0), 100));
        if (ms < 1000) return { status: 204, headers };
        await visitEvent(id, { t: 'time', path: body.path, ms, scroll });
        return { status: 204, headers };
    }

    return { status: 400, headers };
}

export async function POST(request) {
    return toResponse(await handle(request));
}

export async function OPTIONS(request) {
    return toResponse(await handle(request));
}
