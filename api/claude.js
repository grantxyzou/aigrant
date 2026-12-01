// The one place the API talks to Claude. ask.js (the chat) and story.js (the
// story canvas) both go through it.
//
// The key is ANTHROPIC_API_KEY in the Static Web App's environment variables
// (Azure Portal), never in code. Without it, `claude` is null and each caller
// shows its own non-AI fallback, saying so.
const Anthropic = require('@anthropic-ai/sdk');

const AnthropicClient = Anthropic.default || Anthropic;

// Claude Opus 5.5. CLAUDE_MODEL in the environment overrides it (for example
// claude-haiku-5-5), so trying another model needs no code change.
const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';

// Static Web Apps cuts an API request off at 45 seconds, so each call gets one
// retry at most and gives up in time for the caller's fallback to answer.
const claude = process.env.ANTHROPIC_API_KEY
    ? new AnthropicClient({ timeout: 20_000, maxRetries: 1 })
    : null;

// If the model declines a request on safety grounds, the API re-runs it on
// another model in the same call instead of returning nothing.
const FALLBACKS = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };

// The answer's text. Thinking blocks, and the marker a fallback leaves, are
// skipped. Null when the request was refused or the answer was cut off, so the
// caller falls back rather than showing half an answer.
function textOf(response) {
    if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') return null;
    const text = response.content
        .filter((b) => b.type === 'text')
        .map((b) => b.text)
        .join('')
        .trim();
    return text || null;
}

module.exports = { claude, MODEL, FALLBACKS, textOf, AnthropicClient };
