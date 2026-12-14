// A case study's highlights (caseStudies.js) mark emphasis with **bold** and
// _italic_. The page renders the parts; the Ask chat, the story composer and
// the reading time take the plain text.
export function highlightParts(text) {
  return text.split(/(\*\*[^*]+\*\*|_[^_]+_)/).filter(Boolean).map((t) => {
    if (t.startsWith('**')) return { text: t.slice(2, -2), bold: true }
    if (t.length > 2 && t.startsWith('_') && t.endsWith('_')) return { text: t.slice(1, -1), italic: true }
    return { text: t }
  })
}

export const highlightText = (text) => highlightParts(text).map((p) => p.text).join('')

// All of a case study's highlights as plain lines: "Problem: …".
export const highlightLines = (cs) => (cs.highlights || []).map((h) => `${h.term}: ${highlightText(h.text)}`)
