// The sums behind the private /insights page (api/insights.js): the visits of
// the last 30 days turned into totals, per-page reading, who each visit could
// be, and the comparisons the page's observations are drawn from. Pure
// functions over the visits read from the store, so they can be run on made-up
// visits to check them.

const tally = (map, key, by = 1) => { if (key) map.set(key, (map.get(key) || 0) + by); };
const top = (map, n = 12) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, count]) => ({ name, count }));
const day = (ms) => new Date(ms).toISOString().slice(0, 10);

// Where a visit came from, in words: a campaign tag, the site that linked to
// it, or "direct" (typed, bookmarked, or a link in an app or email).
export function sourceOf(meta) {
    if (meta.utm_source) return meta.utm_source + (meta.utm_medium ? ` / ${meta.utm_medium}` : '');
    return meta.from || 'direct';
}

export const placeOf = (meta) => [meta.city, meta.region, meta.country].filter(Boolean).join(', ') || null;

// Turns one visit's log into its steps: each page with its time on screen and
// how far it was read, with the questions and clicks made on the way.
export function stepsOf(log) {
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

// ---- Who a visit could be -----------------------------------------------------
// A guess from behaviour alone: where the visit came from, what it read and
// what it clicked. Nothing here knows who anyone is; the site keeps no name,
// address or IP. `kind` is one of a few broad sorts of visitor, `sure` says
// whether more than one sign points the same way, and `why` lists the signs
// in plain words for the page to show.

const SEARCH = /google|bing|duckduckgo|yahoo|baidu|ecosia|brave|kagi|startpage/i;
const ASSISTANT = /chatgpt|openai|perplexity|claude|gemini|copilot/i;
const CLOSE_READ_MS = 45 * 1000;

export function whoCouldItBe(meta, steps) {
    const views = steps.filter((s) => s.t === 'page');
    const totalMs = views.reduce((n, s) => n + s.ms, 0);
    const clicks = steps.filter((s) => s.t === 'click').map((s) => s.name);
    const asks = steps.filter((s) => s.t === 'ask').length;
    const source = sourceOf(meta);
    const cases = new Map();
    for (const s of views) if (s.path.startsWith('/work/')) cases.set(s.path, (cases.get(s.path) || 0) + s.ms);
    const closeReads = [...cases.values()].filter((ms) => ms >= CLOSE_READ_MS).length;

    const fromLinkedIn = /linkedin|lnkd/i.test(source);
    const resume = clicks.includes('resume-pdf');
    const email = clicks.includes('email');
    const returning = meta.returning === '1';

    const why = [];
    if (fromLinkedIn) why.push('came from LinkedIn');
    if (resume) why.push('downloaded the resume PDF');
    if (email) why.push('clicked the email link');
    if (closeReads) why.push(`read ${closeReads} case ${closeReads === 1 ? 'study' : 'studies'} closely`);
    if (asks) why.push(`asked the AI ${asks === 1 ? 'a question' : `${asks} questions`}`);
    if (returning) why.push('has been here before');

    // Reaching for the resume or the inbox is the clearest sign of hiring;
    // LinkedIn plus real reading is a softer one.
    if (resume || email) return { kind: 'hiring', sure: fromLinkedIn || closeReads > 0 || (resume && email), why };
    if (fromLinkedIn && (cases.size > 0 || totalMs >= 60 * 1000)) return { kind: 'hiring', sure: closeReads > 0, why };
    if (closeReads >= 2 || cases.size >= 3) return { kind: 'reviewer', sure: closeReads >= 2, why };
    if (returning && source === 'direct') return { kind: 'acquaintance', sure: views.length > 1, why: [...why, 'typed or saved the address'] };
    if (/github/i.test(source)) return { kind: 'builder', sure: false, why: ['came from GitHub', ...why] };
    if (ASSISTANT.test(source)) return { kind: 'assistant', sure: true, why: [`sent by ${source}`, ...why] };
    if (SEARCH.test(source)) return { kind: 'searcher', sure: true, why: [`came from ${source}`, ...why] };
    if (asks) return { kind: 'curious', sure: asks > 1, why };
    if (views.length <= 1 && totalMs < 15 * 1000) return { kind: 'glance', sure: true, why: ['one page, under 15 seconds'] };
    return { kind: 'browser', sure: false, why };
}

// ---- The month, summed ----------------------------------------------------------

// How one slice of visitors (a source, a device, new or returning) behaves.
function slice() { return { visits: 0, ms: 0, multi: 0, asked: 0 }; }
function addTo(map, key, ms, multi, asked) {
    if (!key) return;
    const s = map.get(key) || slice();
    s.visits += 1; s.ms += ms; s.multi += multi ? 1 : 0; s.asked += asked ? 1 : 0;
    map.set(key, s);
}
const slices = (map, n = 8) => [...map]
    .sort((a, b) => b[1].visits - a[1].visits)
    .slice(0, n)
    .map(([name, s]) => ({
        name,
        visits: s.visits,
        avgMs: Math.round(s.ms / s.visits),
        multiShare: Math.round((s.multi / s.visits) * 100),
        askedShare: Math.round((s.asked / s.visits) * 100),
    }));

export function summarize(visits, { sampleAt = Infinity } = {}) {
    const pages = new Map();
    const sources = new Map(), places = new Map(), countries = new Map(), devices = new Map();
    const moves = new Map(), entries = new Map(), exits = new Map();
    const perDay = new Map(), audience = new Map();
    const bySource = new Map(), byDevice = new Map(), byReturn = new Map();
    const starts = [];
    let totalMs = 0, onePage = 0, returning = 0, asked = 0, clicked = 0, resume = 0, email = 0;

    for (const v of visits) {
        const views = v.steps.filter((s) => s.t === 'page');
        const ms = views.reduce((n, s) => n + s.ms, 0);
        const didAsk = v.steps.some((s) => s.t === 'ask');
        const clicks = v.steps.filter((s) => s.t === 'click').map((s) => s.name);
        const multi = views.length > 1;
        const source = sourceOf(v.meta);
        totalMs += ms;
        if (!multi) onePage += 1;
        if (v.meta.returning === '1') returning += 1;
        if (didAsk) asked += 1;
        if (clicks.length) clicked += 1;
        if (clicks.includes('resume-pdf')) resume += 1;
        if (clicks.includes('email')) email += 1;
        const start = Number(v.meta.start);
        if (start) { tally(perDay, day(start)); starts.push(start); }
        tally(sources, source);
        tally(places, placeOf(v.meta));
        tally(countries, v.meta.country);
        tally(devices, v.meta.device);
        tally(audience, whoCouldItBe(v.meta, v.steps).kind);
        addTo(bySource, source, ms, multi, didAsk);
        addTo(byDevice, v.meta.device, ms, multi, didAsk);
        addTo(byReturn, v.meta.returning === '1' ? 'returning' : 'new', ms, multi, didAsk);
        if (views[0]) tally(entries, views[0].path);
        if (views.at(-1)) tally(exits, views.at(-1).path);
        views.forEach((s, i) => {
            const p = pages.get(s.path) || { path: s.path, views: 0, visits: new Set(), ms: 0, scroll: 0, timed: 0, bounces: 0, depth: Array(10).fill(0) };
            p.views += 1;
            p.visits.add(v.id);
            p.ms += s.ms;
            if (s.ms > 0) {
                p.timed += 1;
                p.scroll += s.scroll;
                // How many readers got at least 10%, 20% … 100% of the way down.
                for (let d = 0; d < 10; d += 1) if (s.scroll >= (d + 1) * 10) p.depth[d] += 1;
            }
            if (i === 0 && !multi) p.bounces += 1;
            pages.set(s.path, p);
            if (i > 0 && views[i - 1].path !== s.path) tally(moves, `${views[i - 1].path} → ${s.path}`);
        });
    }

    const n = visits.length;
    const share = (count) => (n ? Math.round((count / n) * 100) : 0);
    return {
        summary: {
            visits: n,
            avgVisitMs: n ? Math.round(totalMs / n) : 0,
            onePageShare: share(onePage),
            returningShare: share(returning),
            askedShare: share(asked),
            clickedShare: share(clicked),
            resumeVisits: resume,
            emailVisits: email,
            sampled: n >= sampleAt,
        },
        pages: [...pages.values()]
            .map((p) => ({
                path: p.path,
                views: p.views,
                visitors: p.visits.size,
                avgMs: p.views ? Math.round(p.ms / p.views) : 0,
                avgScroll: p.timed ? Math.round(p.scroll / p.timed) : null,
                // Visits that started here and opened nothing else.
                bounces: p.bounces,
                // Of the views with a reading time, how many reached each tenth.
                timed: p.timed,
                depth: p.depth,
            }))
            .sort((a, b) => b.views - a.views),
        sources: top(sources),
        places: top(places, 15),
        countries: top(countries),
        devices: top(devices, 3),
        moves: top(moves, 10),
        entries: top(entries, 40),
        exits: top(exits, 40),
        audience: top(audience, 12),
        compare: { sources: slices(bySource), devices: slices(byDevice, 3), returning: slices(byReturn, 2) },
        // When each visit started, for the time-of-week heatmap (drawn in the
        // viewer's own time zone).
        starts,
        perDay,
    };
}

export function journeyOf(v) {
    return {
        id: v.id,
        start: Number(v.meta.start) || null,
        source: sourceOf(v.meta),
        place: placeOf(v.meta),
        device: v.meta.device || null,
        returning: v.meta.returning === '1',
        who: whoCouldItBe(v.meta, v.steps),
        steps: v.steps,
    };
}
