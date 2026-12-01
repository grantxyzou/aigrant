import { checkRateLimit, getClientIp, getCorsHeaders, toResponse } from './_lib/http.js';

// The contribution calendar from Grant's public GitHub profile, as plain data
// for the homepage graph (src/GitHubActivity.jsx).
//
// It reads the same calendar anyone sees on github.com/<login>, so it needs no
// token and shows nothing that is not already public. The page's own server
// fetches it: the visitor's browser never talks to GitHub or to a third-party
// widget host, and the site's Content-Security-Policy stays "self" only.
//
// The calendar is HTML, not an API, so GitHub can change its shape. The parser
// asks for little (a date and a level per day) and, if it cannot find a full
// year of days, answers 503 and the page shows no graph — never a wrong one.

const LOGIN = 'grantxyzou';
const SOURCE = `https://github.com/users/${LOGIN}/contributions`;
const CACHE_MS = 6 * 60 * 60 * 1000;
let cached = null; // { at, activity }

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? null;

export function parseCalendar(html) {
    // One <tool-tip for="<day id>">3 contributions on December 1st.</tool-tip> per day.
    const counts = new Map();
    for (const [, id, text] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g)) {
        const n = text.trim().match(/^([\d,]+)\s+contribution/);
        counts.set(id, n ? Number(n[1].replace(/,/g, '')) : 0);
    }

    const days = [];
    for (const [tag] of html.matchAll(/<td\b[^>]*\bContributionCalendar-day\b[^>]*>/g)) {
        const date = attr(tag, 'data-date');
        const level = Number(attr(tag, 'data-level'));
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !(level >= 0 && level <= 4)) continue;
        const id = attr(tag, 'id');
        days.push({ date, level, count: counts.has(id) ? counts.get(id) : null });
    }
    days.sort((a, b) => a.date.localeCompare(b.date));

    const heading = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
    const summed = days.every((d) => d.count !== null) ? days.reduce((n, d) => n + d.count, 0) : null;
    const total = heading ? Number(heading[1].replace(/,/g, '')) : summed;
    return { days, total };
}

async function handle(request) {
    const headers = {
        ...getCorsHeaders(request),
        // Vercel's CDN keeps the answer for six hours, so most visits never run this.
        'Cache-Control': 'public, s-maxage=21600, stale-while-revalidate=86400',
    };
    if (request.method === 'OPTIONS') return { status: 204, headers };

    const clientIp = getClientIp(request)
        || (process.env.NODE_ENV !== 'production' ? '127.0.0.1' : null);
    if (!clientIp) {
        return { status: 400, headers, jsonBody: { success: false, error: 'Unable to identify client.' } };
    }
    const rateCheck = checkRateLimit(`github-activity:${clientIp}`, { limit: 30, windowMs: 2 * 60 * 1000 });
    if (!rateCheck.allowed) {
        return {
            status: 429,
            headers: { ...headers, 'Cache-Control': 'no-store', 'Retry-After': rateCheck.retryAfter.toString() },
            jsonBody: { success: false, error: 'Too many requests. Try again shortly.' }
        };
    }

    if (cached && Date.now() - cached.at < CACHE_MS) {
        return { status: 200, headers, jsonBody: { success: true, activity: cached.activity } };
    }

    try {
        const response = await fetch(SOURCE, {
            headers: { 'x-requested-with': 'XMLHttpRequest', accept: 'text/html' },
            signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
        const { days, total } = parseCalendar(await response.text());
        // A year is 365–371 days on the calendar; much less means the page changed.
        if (days.length < 300) throw new Error(`only ${days.length} days found in the calendar`);
        const activity = { login: LOGIN, profile: `https://github.com/${LOGIN}`, total, days };
        cached = { at: Date.now(), activity };
        return { status: 200, headers, jsonBody: { success: true, activity } };
    } catch (error) {
        console.error('github-activity read failed:', error.message);
        return { status: 503, headers: { ...headers, 'Cache-Control': 'no-store' }, jsonBody: { success: false, error: 'read_failed' } };
    }
}

export async function GET(request) {
    return toResponse(await handle(request));
}

export async function OPTIONS(request) {
    return toResponse(await handle(request));
}
