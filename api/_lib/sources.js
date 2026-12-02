// The Ask chat's citable sources. Every answer cites these by id as [[id]];
// the server keeps only ids listed here, so a model can never invent a source,
// and the page turns each one into a numbered link to the section it names.
//
// href is a path on this site (/work/<slug>#<section id>). The section ids live
// on the blocks in src/caseStudies.js, and scripts/check-sources.mjs fails the
// build if an href here points at one that does not exist.
//
// What each id covers is not written here: scripts/export-knowledge.mjs files
// every published section under the source whose anchor it sits below, so the
// chat reads the page text itself (api/_lib/knowledge.generated.js).
//
// `background` has no href on purpose: it is api/_lib/facts.json, the few confirmed
// facts no page shows. Citing it says so, rather than pointing the reader at a
// page that would not back the claim up.

export const SOURCES = {
    about: {
        label: 'About Grant',
        href: '/',
    },
    'work-azure': {
        label: 'Work experience · Microsoft Azure',
        href: '/#work',
    },
    'work-history': {
        label: 'Work experience · Jungle Scout and Visier',
        href: '/#work',
    },
    'storage-mover': {
        label: 'Storage Mover · The problem',
        href: '/work/azure-storage-mover-s3#problem',
    },
    'storage-mover-outcome': {
        label: 'Storage Mover · The outcome',
        href: '/work/azure-storage-mover-s3#outcome',
    },
    'storage-mover-approach': {
        label: 'Storage Mover · Approach and key decisions',
        href: '/work/azure-storage-mover-s3#approach',
    },
    'storage-mover-validation': {
        label: 'Storage Mover · The validation decision',
        href: '/work/azure-storage-mover-s3#validation',
    },
    'azure-files': {
        label: 'Azure Files · The problem',
        href: '/work/azure-files#problem',
    },
    'azure-files-design': {
        label: 'Azure Files · What I designed',
        href: '/work/azure-files#design',
    },
    'cost-management': {
        label: 'Microsoft Cost Management · What I owned',
        href: '/work/microsoft-cost-management#scope',
    },
    'cost-management-patterns': {
        label: 'Microsoft Cost Management · Copilot patterns',
        href: '/work/microsoft-cost-management#copilot-patterns',
    },
    'ads-setup': {
        label: 'Advertising Analytics · The setup',
        href: '/work/advertising-analytics#setup',
    },
    'ads-research': {
        label: 'Advertising Analytics · Research',
        href: '/work/advertising-analytics#research-qualitative',
    },
    'ads-workshop': {
        label: 'Advertising Analytics · The workshop',
        href: '/work/advertising-analytics#workshop',
    },
    'ads-design': {
        label: 'Advertising Analytics · Design',
        href: '/work/advertising-analytics#design-process',
    },
    bpm: {
        label: 'BPM · The problem',
        href: '/work/bpm#problem',
    },
    'bpm-running': {
        label: 'BPM · Running it like a product',
        href: '/work/bpm#running-it',
    },
    'bpm-kudos': {
        label: 'BPM · The kudos story',
        href: '/work/bpm#kudos',
    },
    'bpm-honest-state': {
        label: 'BPM · Honest state',
        href: '/work/bpm#honest-state',
    },
    'bpm-stats': {
        label: 'BPM · Choosing what not to measure',
        href: '/work/bpm#what-not-to-measure',
    },
    'bpm-clubs': {
        label: 'BPM · From one club to many',
        href: '/work/bpm#many-clubs',
    },
    'bpm-ai': {
        label: 'BPM · How I use AI to build it',
        href: '/work/bpm#ai-build',
    },
    'bpm-now': {
        label: 'BPM · Where it is now',
        href: '/work/bpm#now',
    },
    background: {
        label: 'Grant’s background notes (not a page on this site)',
        href: null,
    },
};

// The block the system prompt carries, so the model sees exactly the ids the
// server will accept.
export const sourcesPrompt = Object.entries(SOURCES)
    .map(([id, s]) => `- ${id}: ${s.label}`)
    .join('\n');

const MARKER = /\[\[([^\]]+)\]\]/g;

// Keep the markers that name a real source, drop the rest, and list the
// sources in the order the answer first cites them. The text keeps its
// [[id]] markers: the page numbers them, and sending the conversation back
// keeps the model writing in the same format.
export function resolveCitations(text) {
    const order = [];
    const cleaned = String(text).replace(MARKER, (_m, inner) => {
        const ids = inner.split(',').map((x) => x.trim()).filter((id) => SOURCES[id]);
        ids.forEach((id) => { if (!order.includes(id)) order.push(id); });
        return ids.length ? `[[${ids.join(',')}]]` : '';
    }).replace(/[ \t]+([.,;:!?])/g, '$1');
    return {
        text: cleaned,
        sources: order.map((id) => ({ id, label: SOURCES[id].label, href: SOURCES[id].href })),
    };
}

