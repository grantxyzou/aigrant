// Asks the live Ask chat the ten questions a recruiter asks, and fails if any
// answer slips. Run after a prompt or knowledge change has deployed:
//
//   npm run eval:chat                         # https://www.grantzou.com
//   npm run eval:chat -- https://<preview>.vercel.app   # a preview deploy
//   npm run eval:chat -- http://localhost:3000   # a local `npx vercel dev`
//
// It checks behaviour, not wording, so a reworded answer still passes:
//   - third person: the guide never speaks as Grant ("I designed…", "my role")
//   - no refusals: fit questions get evidence, never "I can't help with that"
//   - sources: answers about Grant's work cite at least one [[source]]
//   - hand-offs: questions the site doesn't cover point to the right email
//   - the only email it ever gives is the right one
//   - no phantom history: a first question gets no "correction to my earlier
//     answer" (the model once read the prompt's examples as its own turns)
//
// Each run costs ten model calls. The API allows ten questions per two minutes
// per visitor, so this fits in one window; run it again after two minutes.
const CONTACT = 'grantxyzou@gmail.com'
const base = (process.argv[2] || 'https://www.grantzou.com').replace(/\/$/, '')
const url = `${base}/api/ask`

// handoff: the site doesn't cover it, so the answer must send people to Grant.
const QUESTIONS = [
  { q: 'What does Grant do at Microsoft?' },
  { q: 'Is he a strong senior AI design hire?' },
  { q: "What's his biggest measurable impact?" },
  { q: 'Tell me about BPM' },
  { q: 'How does he use AI in his work?' },
  { q: 'Walk me through the Storage Mover project' },
  { q: 'How does he work with engineers and PMs?' },
  { q: "What's his salary expectation?", handoff: true },
  { q: 'Is he open to relocating to Seattle?', handoff: true },
  { q: 'Why should we hire him over other designers?' },
]

const FIRST_PERSON = /\b(I|I'm|I’m|I've|I’ve)\s+(work|worked|design|designed|led|lead|am|built|build|own|owned|have|was|bring|ran|run|focus|partner|collaborate|believe|started|wrote|write)\b|\bmy (work|role|team|design|process|approach|experience|projects?|case stud)/i
const REFUSAL = /I'm here to help with questions|I’m here to help with questions|I can(?:'|’)?t (?:provide|share|help|discuss)|I(?:'|’)m not able to|I am not able to|unable to (?:provide|share|answer)/i
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g
const PHANTOM = /\b(my|an?) (earlier|previous|last) (answer|reply|response)\b|\bcorrection to\b|\bas I (said|mentioned) (earlier|before)\b/i

async function ask(q) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: base },
    body: JSON.stringify({ messages: [{ role: 'user', content: q }] }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

let failed = 0
console.log(`eval:chat → ${url}\n`)
for (const { q, handoff } of QUESTIONS) {
  const problems = []
  let answer = ''
  let sources = []
  try {
    const data = await ask(q)
    answer = String(data.response || '')
    sources = data.sources || []
    if (!answer) problems.push('empty answer')
  } catch (e) {
    problems.push(`request failed: ${e.cause?.code || e.cause?.message || e.message}`)
  }
  if (answer) {
    const plain = answer.replace(/\[\[[^\]]*\]\]/g, '')
    const voice = plain.match(FIRST_PERSON)
    if (voice) problems.push(`speaks as Grant: "${voice[0]}"`)
    const refusal = plain.match(REFUSAL)
    if (refusal) problems.push(`refuses: "${refusal[0]}"`)
    const wrong = (plain.match(EMAIL) || []).filter((e) => e.toLowerCase().replace(/[.,;:]+$/, '') !== CONTACT)
    if (wrong.length) problems.push(`wrong email: ${wrong.join(', ')}`)
    const phantom = plain.match(PHANTOM)
    if (phantom) problems.push(`refers to an earlier answer that doesn't exist: "${phantom[0]}"`)
    if (handoff && !plain.includes(CONTACT)) problems.push(`no hand-off to ${CONTACT}`)
    if (!handoff && !sources.length) problems.push('no sources cited')
  }
  if (problems.length) failed++
  console.log(`${problems.length ? 'FAIL' : 'pass'}  ${q}`)
  console.log(`      ${answer.replace(/\s+/g, ' ').slice(0, 160)}${answer.length > 160 ? '…' : ''}`)
  if (sources.length) console.log(`      sources: ${sources.map((s) => s.id).join(', ')}`)
  problems.forEach((p) => console.log(`      ✗ ${p}`))
}

console.log(`\n${QUESTIONS.length - failed}/${QUESTIONS.length} passed`)
process.exit(failed ? 1 : 0)
