import { Redis } from '@upstash/redis';

// What visitors do on the site: each visit (where it came from, roughly where
// the visitor is, the pages read and for how long), the questions asked in the
// chat (with the answer they got) and the links clicked out of the site. Kept
// in Upstash Redis, connected to this project in Vercel → Storage, and read on
// the private /insights page (api/insights.js).
//
// Without the database connected, nothing is kept and nothing breaks: every
// function here is best-effort and never throws, so the chat answers either way.
//
// Never kept: the visitor's IP address, or an email address or phone number
// typed into a question (redact() swaps them out first). Location is the city
// Vercel reads from the address (its x-vercel-ip-* headers), never the address.
// A visit is one browser tab (src/track.js): there are no cookies, and nothing
// links one visit to the next beyond a "has been here before" flag.

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const store = url && token ? new Redis({ url, token }) : null;

export const QUESTIONS_KEY = 'chat:questions';
export const MAX_QUESTIONS = 2000;
export const EVENTS_TOTAL = 'events:total';
export const eventsDayKey = (day) => `events:day:${day}`;
const DAY_KEY_TTL = 60 * 60 * 24 * 400; // a little over a year

// Long enough to read an answer, short enough that the list stays small.
const MAX_ANSWER = 2000;

export function redact(text) {
    return String(text)
        .replace(/[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}/gi, '[email]')
        // Nine digits or more is a phone number; "2019-2022" (eight) is not.
        .replace(/\+?\d[\d\s().-]{7,}\d/g, (m) => (m.replace(/\D/g, '').length >= 9 ? '[number]' : m));
}

// A question asked on a preview build (testing a change) is marked as such;
// visits and clicks are counted on the live site only.
const ENV = process.env.VERCEL_ENV === 'production' ? null : (process.env.VERCEL_ENV || 'dev');

const day = (date = new Date()) => date.toISOString().slice(0, 10);

// Best-effort, with a time limit so a slow database never holds an answer up.
async function attempt(label, work) {
    if (!store) return;
    try {
        await Promise.race([
            work(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('timed out')), 1500)),
        ]);
    } catch (error) {
        console.error(`[store] ${label} failed:`, error.message);
    }
}

// ---- Visits ----------------------------------------------------------------
// visits              sorted set: visit id, scored by when it started
// visit:<id>          hash: where it came from and where the visitor is
// visit:<id>:log      list: what happened, in order (view, time, ask, click)
export const VISITS = 'visits';
export const visitKey = (id) => `visit:${id}`;
export const visitLogKey = (id) => `visit:${id}:log`;
const VISIT_TTL = 60 * 60 * 24 * 120; // four months
const MAX_VISITS = 5000;
const MAX_VISIT_EVENTS = 300;
export const VISIT_ID = /^[a-z0-9-]{8,40}$/i;

function appendToVisit(p, id, event) {
    p.rpush(visitLogKey(id), JSON.stringify({ at: Date.now(), ...event }))
        .ltrim(visitLogKey(id), -MAX_VISIT_EVENTS, -1)
        .expire(visitLogKey(id), VISIT_TTL);
    return p;
}

// One step of a visit. `meta` (where it came from and where the visitor is)
// is written the first time only.
export function visitEvent(id, event, meta) {
    if (ENV || !VISIT_ID.test(id || '')) return Promise.resolve();
    return attempt('visitEvent', () => {
        const p = store.pipeline();
        if (meta) {
            const now = Date.now();
            p.zadd(VISITS, { nx: true }, { score: now, member: id })
                .zremrangebyrank(VISITS, 0, -MAX_VISITS - 1);
            for (const [field, value] of Object.entries({ start: now, ...meta })) {
                if (value !== null && value !== undefined && value !== '') p.hsetnx(visitKey(id), field, String(value));
            }
            p.expire(visitKey(id), VISIT_TTL);
        }
        return appendToVisit(p, id, event).exec();
    });
}

// ---- Questions and clicks ---------------------------------------------------

// One question and the answer it got.
export function logQuestion({ question, answer, sources, fallback, page, via, turn, country, self, visit }) {
    const entry = {
        at: new Date().toISOString(),
        q: redact(question),
        a: redact(answer).slice(0, MAX_ANSWER),
        sources: (sources || []).map((s) => s.id).filter(Boolean),
        fallback: !!fallback,
        page: page || null,
        via: via || null,
        turn: turn || 1,
        country: country || null,
        ...(ENV && { env: ENV }),
        ...(self && { self: true }),
        ...(visit && VISIT_ID.test(visit) && { visit }),
    };
    return attempt('logQuestion', () => {
        const p = store.pipeline()
            .lpush(QUESTIONS_KEY, JSON.stringify(entry))
            .ltrim(QUESTIONS_KEY, 0, MAX_QUESTIONS - 1);
        // The daily counts are visitors' on the live site alone.
        if (!ENV && !self) {
            p.hincrby(eventsDayKey(day()), 'question', 1)
                .expire(eventsDayKey(day()), DAY_KEY_TTL)
                .hincrby(EVENTS_TOTAL, 'question', 1);
            if (entry.visit) appendToVisit(p, entry.visit, { t: 'ask', q: entry.q.slice(0, 200), path: entry.page });
        }
        return p.exec();
    });
}

// One click, counted per day and in total, and kept in its visit.
export function countEvent(name, visit) {
    if (ENV) return Promise.resolve();
    return attempt('countEvent', () => {
        const p = store.pipeline()
            .hincrby(eventsDayKey(day()), name, 1)
            .expire(eventsDayKey(day()), DAY_KEY_TTL)
            .hincrby(EVENTS_TOTAL, name, 1);
        if (visit && VISIT_ID.test(visit)) appendToVisit(p, visit, { t: 'click', name });
        return p.exec();
    });
}

export { day };
