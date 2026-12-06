import { createHash, timingSafeEqual } from 'node:crypto';
import { store, QUESTIONS_KEY, EVENTS_TOTAL, eventsDayKey, day, VISITS, visitKey, visitLogKey } from './_lib/store.js';
import { checkRateLimit, getClientIp, getCorsHeaders, toResponse } from './_lib/http.js';

// The private /insights page's data (api/_lib/store.js): the visits of the last
// 30 days, summed up (pages and time on them, where visitors came from and are,
// how they moved), the most recent visits step by step, what visitors asked
// the chat and the clicks out of the site. Only for Grant, behind a passcode
// he sets himself in Vercel → aigrant → Settings → Environment Variables as
// INSIGHTS_KEY. It is never written in the code, the chat or a file.
//
// POST { "key": "..." } → { summary, pages, sources, places, devices, moves,
//   journeys, questions, totals, days }

const DAYS = 30;
const QUESTIONS = 500;
// Enough for a personal site's month; the summary says when it is a sample.
const VISITS_READ = 600;
const JOURNEYS = 100;

const tally = (map, key, by = 1) => { if (key) map.set(key, (map.get(key) || 0) + by); };
const top = (map, n = 12) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, count]) => ({ name, count }));

// Where a visit came from, in words: a campaign tag, the site that linked to
// it, or "direct" (typed, bookmarked, or a link in an app or email).
function sourceOf(meta) {
    if (meta.utm_source) return meta.utm_source + (meta.utm_medium ? ` / ${meta.utm_medium}` : '');
    return meta.from || 'direct';
}

const placeOf = (meta) => [meta.city, meta.region, meta.country].filter(Boolean).join(', ') || null;

// Turns one visit's log into its steps: each page with its time on screen and
// how far it was read, with the questions and clicks made on the way.
function stepsOf(log) {
    const steps = [];
    let current = null;
    for (const e of log) {
        if (e.t === 'view') {
            current = { t: 'page', path: e.path, at: e.at, ms: 0, scroll: 0 };
            steps.push(current);
        } else if (e.t === 'time') {
            const target = current?.path === e.path ? current : [...steps].reverse().find((s) => s.t === 'page' && s.path === e.path);
            if (target) { target.ms += e.ms; target.scroll = Math.max(target.scroll, e.scroll || 0); }
        } else if (e.t === 'ask' || e.t === 'click') {
            steps.push({ t: e.t, at: e.at, ...(e.q && { q: e.q }), ...(e.name && { name: e.name }) });
        }
    }
    return steps;
}

function summarize(visits) {
    const pages = new Map();
    const sources = new Map(), places = new Map(), countries = new Map(), devices = new Map();
    const moves = new Map(), entries = new Map(), exits = new Map();
    let totalMs = 0, onePage = 0, returning = 0, asked = 0, clicked = 0;

    for (const v of visits) {
        const views = v.steps.filter((s) => s.t === 'page');
        const ms = views.reduce((n, s) => n + s.ms, 0);
        totalMs += ms;
        if (views.length <= 1) onePage += 1;
        if (v.meta.returning === '1') returning += 1;
        if (v.steps.some((s) => s.t === 'ask')) asked += 1;
        if (v.steps.some((s) => s.t === 'click')) clicked += 1;
        tally(sources, sourceOf(v.meta));
        tally(places, placeOf(v.meta));
        tally(countries, v.meta.country);
        tally(devices, v.meta.device);
        if (views[0]) tally(entries, views[0].path);
        if (views.at(-1)) tally(exits, views.at(-1).path);
        views.forEach((s, i) => {
            const p = pages.get(s.path) || { path: s.path, views: 0, visits: new Set(), ms: 0, scroll: 0, timed: 0 };
            p.views += 1;
            p.visits.add(v.id);
            p.ms += s.ms;
            if (s.ms > 0) { p.timed += 1; p.scroll += s.scroll; }
            pages.set(s.path, p);
            if (i > 0 && views[i - 1].path !== s.path) tally(moves, `${views[i - 1].path} → ${s.path}`);
        });
    }

    const n = visits.length;
    return {
        summary: {
            visits: n,
            avgVisitMs: n ? Math.round(totalMs / n) : 0,
            onePageShare: n ? Math.round((onePage / n) * 100) : 0,
            returningShare: n ? Math.round((returning / n) * 100) : 0,
            askedShare: n ? Math.round((asked / n) * 100) : 0,
            clickedShare: n ? Math.round((clicked / n) * 100) : 0,
            sampled: n >= VISITS_READ,
        },
        pages: [...pages.values()]
            .map((p) => ({
                path: p.path,
                views: p.views,
                visitors: p.visits.size,
                avgMs: p.views ? Math.round(p.ms / p.views) : 0,
                avgScroll: p.timed ? Math.round(p.scroll / p.timed) : null,
            }))
            .sort((a, b) => b.views - a.views),
        sources: top(sources),
        places: top(places, 15),
        countries: top(countries),
        devices: top(devices, 3),
        moves: top(moves, 10),
        entries: top(entries, 6),
        exits: top(exits, 6),
    };
}

async function readVisits() {
    const since = Date.now() - DAYS * 864e5;
    const ids = await store.zrange(VISITS, '+inf', since, { byScore: true, rev: true, offset: 0, count: VISITS_READ });
    if (!ids?.length) return [];
    const p = store.pipeline();
    ids.forEach((id) => p.hgetall(visitKey(id)).lrange(visitLogKey(id), 0, -1));
    const rows = await p.exec();
    return ids.map((id, i) => {
        const meta = rows[i * 2] || {};
        const log = (rows[i * 2 + 1] || []).filter((e) => e && typeof e === 'object');
        // hgetall gives numbers back as numbers; the summary reads strings.
        for (const k of Object.keys(meta)) meta[k] = String(meta[k]);
        return { id, meta, steps: stepsOf(log) };
    }).filter((v) => v.steps.length);
}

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
        const [[questions, totals, ...perDay], visits] = await Promise.all([p.exec(), readVisits()]);
        return {
            status: 200,
            headers,
            jsonBody: {
                ...summarize(visits),
                journeys: visits.slice(0, JOURNEYS).map((v) => ({
                    id: v.id,
                    start: Number(v.meta.start) || null,
                    source: sourceOf(v.meta),
                    place: placeOf(v.meta),
                    device: v.meta.device || null,
                    returning: v.meta.returning === '1',
                    steps: v.steps,
                })),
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
