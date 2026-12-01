// Everything the Ask chat knows, as the block its system prompt carries: each
// published section under the citation id it is cited by. Built at build time by
// scripts/export-knowledge.mjs from the pages themselves and api/facts.json.
const knowledge = require('./knowledge.generated.json');

const knowledgePrompt = Object.entries(knowledge)
    .map(([id, k]) => `### [[${id}]] ${k.label}\n${k.text}`)
    .join('\n\n');

module.exports = { knowledgePrompt };
