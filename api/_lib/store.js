import { Redis } from '@upstash/redis';

// What visitors do on the site that page views can't show: the questions they
// ask the chat (with the answer they got) and the links they click out of the
// site. Kept in Upstash Redis, connected to this project in Vercel → Storage,
// and read on the private /insights page (api/insights.js).
//
// Without the database connected, nothing is kept and nothing breaks: every
// function here is best-effort and never throws, so the chat answers either way.
//
// Never kept: the visitor's IP address, or an email address or phone number
// typed into a question (redact() swaps them out first). The country comes
// from Vercel's own header and is the finest location kept.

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
// clicks are counted on the live site only.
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

// One question and the answer it got.
export function logQuestion({ question, answer, sources, fallback, page, via, turn, country, self }) {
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
        }
        return p.exec();
    });
}

// One click or action, counted per day and in total.
export function countEvent(name) {
    if (ENV) return Promise.resolve();
    return attempt('countEvent', () => store.pipeline()
        .hincrby(eventsDayKey(day()), name, 1)
        .expire(eventsDayKey(day()), DAY_KEY_TTL)
        .hincrby(EVENTS_TOTAL, name, 1)
        .exec());
}

export { day };
