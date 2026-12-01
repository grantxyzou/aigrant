// Everything the Ask chat knows, as the block its system prompt carries: each
// published section under the citation id it is cited by. Built at build time by
// scripts/export-knowledge.mjs from the pages themselves and api/_lib/facts.json.
import knowledge from './knowledge.generated.js';

export const knowledgePrompt = Object.entries(knowledge)
    .map(([id, k]) => `### [[${id}]] ${k.label}\n${k.text}`)
    .join('\n\n');

