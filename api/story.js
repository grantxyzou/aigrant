import { checkRateLimit, getClientIp, getCorsHeaders, toResponse } from './_lib/http.js';
import { claude, MODEL, FALLBACKS, textOf, AnthropicClient } from './_lib/claude.js';
// The published case studies, exported at build time by
// scripts/export-knowledge.mjs. They are the only thing a story may be
// written from, so a story can never say more than the page it came from.
import caseStudies from './_lib/caseStudies.generated.js';
// The site's one switch for stories (src/config.js). Off, nothing is written
// and no model is called.
import { STORIES_ENABLED } from '../src/config.js';

// Microsoft work is shareable only as published. The source is already limited
// to the published page; this adds the rule to the prompt as well.
const MICROSOFT = new Set(['azure-storage-mover-s3', 'azure-files', 'microsoft-cost-management']);

const sourceFor = (cs) => cs.sections
    .map((s) => `[${s.id}] ${s.label}\n${s.text}`)
    .join('\n\n');

// The shape the API holds the model to, so a story always parses. Every field
// is required (structured outputs ask for that); an unused one comes back empty.
const STORY_SCHEMA = {
    type: 'object',
    additionalProperties: false,
    required: ['title', 'sections'],
    properties: {
        title: { type: 'string' },
        sections: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                required: ['kind', 'heading', 'label', 'body', 'list', 'cites'],
                properties: {
                    kind: { type: 'string', enum: ['section', 'callout'] },
                    heading: { type: 'string' },
                    label: { type: 'string' },
                    body: { type: 'array', items: { type: 'string' } },
                    list: { type: 'array', items: { type: 'string' } },
                    cites: { type: 'array', items: { type: 'string' } },
                },
            },
        },
    },
};

const citeFor = (slug, cs, id) => {
    const s = cs.sections.find((x) => x.id === id);
    return s ? { id, label: `${cs.navLabel} · ${s.label}`, href: `/work/${slug}#${id}` } : null;
};

// What a visitor gets when no model can write the story: the case study itself,
// section by section, each block citing the section it is. Labelled as such on
// the page — it is never presented as something written for them.
function caseStudyStory(slug, cs) {
    return cs.sections.map((s) => {
        const lines = s.text.split('\n').filter(Boolean);
        const list = lines.filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
        const body = lines.filter((l) => !l.startsWith('- '));
        return {
            heading: s.label,
            ...(body.length ? { body } : {}),
            ...(list.length ? { list } : {}),
            cites: [citeFor(slug, cs, s.id)],
        };
    });
}

// Keep the model's blocks that cite at least one real section of this case
// study, in the shapes CaseStudy.jsx renders. A block that cites nothing real
// is dropped rather than shown: every sentence on the page must be traceable.
function normalizeSections(raw, slug, cs) {
    if (!Array.isArray(raw)) return { sections: [], dropped: 0 };
    const sections = [];
    let dropped = 0;
    for (const s of raw) {
        if (!s || typeof s !== 'object') continue;
        const strings = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x.trim()) : []);
        const body = strings(s.body);
        const list = strings(s.list);
        const ids = [...new Set(strings(s.cites))];
        const cites = ids.map((id) => citeFor(slug, cs, id)).filter(Boolean);
        if (!body.length && !list.length) continue;
        if (!cites.length) { dropped++; continue; }
        if (s.kind === 'callout' && body.length) {
            const label = typeof s.label === 'string' && s.label.trim() ? s.label : 'The decision';
            sections.push({ callout: { label, body }, cites });
            continue;
        }
        sections.push({
            ...(typeof s.heading === 'string' && s.heading.trim() ? { heading: s.heading } : {}),
            ...(body.length ? { body } : {}),
            ...(list.length ? { list } : {}),
            cites,
        });
    }
    return { sections, dropped };
}

async function handle(request) {
    const headers = getCorsHeaders(request);
    if (request.method === 'OPTIONS') return { status: 204, headers };
    if (!STORIES_ENABLED) {
        return { status: 404, headers, jsonBody: { success: false, error: 'Stories are turned off.' } };
    }

    const clientIp = getClientIp(request)
        || (process.env.NODE_ENV !== 'production' ? '127.0.0.1' : null);
    if (!clientIp) {
        return { status: 400, headers, jsonBody: { success: false, error: 'Unable to identify client.' } };
    }

    // Its own budget, so writing stories never uses up the chat's.
    const rate = checkRateLimit(`story:${clientIp}`, { limit: 15, windowMs: 2 * 60 * 1000 });
    if (!rate.allowed) {
        return {
            status: 429,
            headers: { ...headers, 'Retry-After': rate.retryAfter.toString() },
            jsonBody: { success: false, error: 'Too many requests. Try again shortly.' }
        };
    }

    const body = await request.json().catch(() => ({}));
    const project = typeof body?.project === 'string' ? body.project : '';
    const question = (typeof body?.question === 'string' && body.question.trim() ? body.question : 'Why did you design it this way?').slice(0, 300);

    // Only a published case study can become a story.
    const cs = Object.prototype.hasOwnProperty.call(caseStudies, project) ? caseStudies[project] : null;
    if (!cs) {
        return { status: 400, headers, jsonBody: { success: false, error: 'There is no published case study by that name.' } };
    }

    const fallback = (reason) => ({
        status: 200,
        headers,
        jsonBody: { success: true, project, question, title: cs.title, mode: 'case-study', reason, sections: caseStudyStory(project, cs) }
    });

    if (!claude) return fallback('not_configured');

    try {
        const system = `You write a short, focused story for Grant Zou's design portfolio that answers a visitor's question about one case study: "${cs.title}".

RULES:
- Use ONLY the SOURCE below. Do not add decisions, metrics, names, tools or outcomes it does not state. You choose, order and retell; you never add claims.
- Write in Grant's first person ("I designed…").
- Every block cites the source sections it draws on, by their [id], in "cites". A block that cites nothing will be removed.
- If the source can't answer the question fully, tell the closest honest story it supports and say plainly what it doesn't cover.${MICROSOFT.has(project) ? '\n- This is Microsoft work. Say nothing beyond the source, and never mention any other Microsoft project, team or internal tool.' : ''}

FORMAT: a title and 4-6 blocks: problem → approach → the key decision → why it matters.
- A block of kind "section" has a heading, body paragraphs and an optional list; leave "label" empty.
- Exactly one block, the key decision, has kind "callout": a short label and its body; leave "heading" and "list" empty.

SOURCE:
${sourceFor(cs)}`;

        const response = await claude.beta.messages.create({
            model: MODEL,
            // Thinking counts toward this too.
            max_tokens: 6000,
            // Retelling a source in a new order is moderate work; medium is
            // this model's default, stated so it is a decision.
            output_config: {
                effort: 'medium',
                format: { type: 'json_schema', schema: STORY_SCHEMA },
            },
            ...FALLBACKS,
            system,
            messages: [{ role: 'user', content: `Visitor question: ${question}` }],
        // One long attempt, not two short ones: a story takes longer than a
        // chat answer, and the visitor is watching a "Writing…" state.
        }, { timeout: 60_000, maxRetries: 0 });

        const text = textOf(response);
        if (!text) return fallback('failed');
        const parsed = JSON.parse(text);
        const { sections, dropped } = normalizeSections(parsed?.sections, project, cs);
        if (!sections.length) return fallback('uncited');

        const title = typeof parsed?.title === 'string' && parsed.title.trim() ? parsed.title : cs.title;
        return { status: 200, headers, jsonBody: { success: true, project, question, title, mode: 'ai', dropped, sections } };
    } catch (error) {
        console.error('Story error:', error instanceof AnthropicClient.APIError ? error.status : '', error.message);
        return fallback('failed');
    }
}

export async function POST(request) {
    return toResponse(await handle(request));
}

export async function OPTIONS(request) {
    return toResponse(await handle(request));
}
