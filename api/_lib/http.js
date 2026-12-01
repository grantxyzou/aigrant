// Shared request helpers for the API functions: rate limiting, the caller's IP,
// CORS headers, message sanitizing, and turning a result into a Response.
const rateLimitStore = new Map();

const DEFAULTS = {
    limit: 10,
    windowMs: 2 * 60 * 1000 // 2 minutes
};

// In memory, so the count lives on one server instance. Vercel reuses warm
// instances, which is enough to slow a curious visitor down; it is not a hard
// guarantee across instances.
export function checkRateLimit(ip, options = {}) {
    const limit = options.limit || DEFAULTS.limit;
    const windowMs = options.windowMs || DEFAULTS.windowMs;
    const now = Date.now();

    // Forget expired windows as we go (no timer, which would keep a
    // serverless instance busy for nothing).
    if (rateLimitStore.size > 1000) {
        for (const [key, record] of rateLimitStore) {
            if (now > record.resetTime) rateLimitStore.delete(key);
        }
    }
    const record = rateLimitStore.get(ip);

    if (!record || now > record.resetTime) {
        rateLimitStore.set(ip, { count: 1, resetTime: now + windowMs });
        return { allowed: true, remaining: limit - 1 };
    }

    if (record.count >= limit) {
        const retryAfter = Math.ceil((record.resetTime - now) / 1000);
        return { allowed: false, remaining: 0, retryAfter };
    }

    record.count++;
    return { allowed: true, remaining: limit - record.count };
}

// Extract client IP from request headers
export function getClientIp(request) {
    // Vercel sets both headers to the caller's address and overwrites any value
    // the caller sent, so neither can be spoofed.
    const realIp = request.headers.get('x-real-ip');
    if (realIp) return realIp.trim();
    const forwarded = request.headers.get('x-forwarded-for');
    return forwarded ? forwarded.split(',')[0].trim() : null;
}

// Build CORS headers with origin restriction
export function getCorsHeaders(request) {
    const allowedOrigins = process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
        : ['https://grantzou.com', 'https://www.grantzou.com'];

    const requestOrigin = request.headers.get('origin') || '';
    const origin = allowedOrigins.includes(requestOrigin)
        ? requestOrigin
        : allowedOrigins[0];

    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Vary': 'Origin',
        'Content-Type': 'application/json'
    };
}

// Validate and sanitize conversation messages
export const MAX_MESSAGE_LENGTH = 1000;
const MAX_CONVERSATION_LENGTH = 20;

export function sanitizeMessages(messages) {
    if (!Array.isArray(messages)) return null;

    return messages
        .slice(-MAX_CONVERSATION_LENGTH)
        .filter(msg => msg && (msg.role === 'user' || msg.role === 'assistant'))
        // The model API refuses an empty message, so one is dropped, not sent.
        .filter(msg => typeof msg.content === 'string' && msg.content.trim())
        .map(msg => ({
            role: msg.role,
            content: msg.content.slice(0, MAX_MESSAGE_LENGTH)
        }));
}

// The handlers return { status, headers, jsonBody }; this makes the Response.
export function toResponse({ status, headers, jsonBody }) {
    return jsonBody === undefined
        ? new Response(null, { status, headers })
        : Response.json(jsonBody, { status, headers });
}
