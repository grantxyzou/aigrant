import { createHash, timingSafeEqual } from 'node:crypto';
import { store, QUESTIONS_KEY, EVENTS_TOTAL, eventsDayKey, day } from './_lib/store.js';
import { checkRateLimit, getClientIp, getCorsHeaders, toResponse } from './_lib/http.js';

// The private /insights page's data: what visitors asked the chat, and the
// clicks out of the site (api/_lib/store.js). Only for Grant, behind a passcode
// he sets himself in Vercel → aigrant → Settings → Environment Variables as
// INSIGHTS_KEY. It is never written in the code, the chat or a file.
//
// POST { "key": "..." } → { questions: [...newest first], totals: {...}, days: [{ day, counts }] }

const DAYS = 30;
const QUESTIONS = 500;

const digest = (s) => createHash('sha256').update(String(s)).digest();

async function handle(request) {
    const headers = { ...getCorsHeaders(request), 'Cache-Control': 'no-store' };
    if (request.method === 'OPTIONS') return { status: 204, headers };

    // Before the passcode is looked at, so guessing is slow.
    const clientIp = getClientIp(request)
        || (process.env.NODE_ENV !== 'production' ? '127.0.0.1' : null);
    if (!clientIp) return { status: 400, headers, jsonBody: { error: 'Unable to identify client.' } };
    const rate = checkRateLimit(`insights:${clientIp}`, { limit: 10, windowMs: 15 * 60 * 1000 });
    if (!rate.allowed) {
        return { status: 429, headers: { ...headers, 'Retry-After': String(rate.retryAfter) }, jsonBody: { error: 'too_many' } };
    }

    const expected = process.env.INSIGHTS_KEY;
    if (!expected) return { status: 503, headers, jsonBody: { error: 'no_key' } };

    const body = await request.json().catch(() => ({}));
    // Both sides hashed first, so the comparison takes the same time whatever
    // the length of the guess.
    if (!timingSafeEqual(digest(body?.key ?? ''), digest(expected))) {
        return { status: 401, headers, jsonBody: { error: 'wrong_key' } };
    }

    if (!store) return { status: 503, headers, jsonBody: { error: 'no_store' } };

    try {
        const today = new Date();
        const dayList = Array.from({ length: DAYS }, (_, i) => day(new Date(today.getTime() - i * 864e5)));
        const p = store.pipeline().lrange(QUESTIONS_KEY, 0, QUESTIONS - 1).hgetall(EVENTS_TOTAL);
        dayList.forEach((d) => p.hgetall(eventsDayKey(d)));
        const [questions, totals, ...perDay] = await p.exec();
        return {
            status: 200,
            headers,
            jsonBody: {
                // The client turns the stored JSON back into objects; a string
                // here is one it couldn't read, so it is skipped.
                questions: (questions || []).filter((q) => q && typeof q === 'object'),
                totals: totals || {},
                days: dayList.map((d, i) => ({ day: d, counts: perDay[i] || {} })),
            },
        };
    } catch (error) {
        console.error('[insights] read failed:', error.message);
        return { status: 503, headers, jsonBody: { error: 'read_failed' } };
    }
}

export async function POST(request) {
    return toResponse(await handle(request));
}

export async function OPTIONS(request) {
    return toResponse(await handle(request));
}
