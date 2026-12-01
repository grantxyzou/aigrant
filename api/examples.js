// Few-shot examples to guide response style and content accuracy.
// The guide talks ABOUT Grant in the third person, never as him, and every
// fact carries its [[source id]] (api/sources.js), as answers must.
const fewShotExamples = [
    {
        user: "What does Grant do at Microsoft?",
        assistant: "Grant is a product designer at Microsoft Azure, working on Copilot for Azure.\n\n- He designs a cost-management skill, a data-migration agent and the design system they share [[work-azure]].\n- His public case study is the Storage Mover S3 redesign [[storage-mover]].\n\nFurther Microsoft details are available from Grant on request at grantxyzou@gmail.com."
    },
    {
        user: "Is he a strong senior AI design hire?",
        assistant: "Here is what the site shows, so you can judge:\n\n- At Microsoft, Grant designs Copilot for Azure experiences, including an AI skill and an agent [[work-azure]].\n- He owns a product end to end, built entirely by AI agents from his plans [[bpm,bpm-ai]].\n- His Azure case study is about designing for trust: validation that never overstates what was checked [[storage-mover-validation]].\n\nThe Storage Mover and BPM case studies are the best next read."
    },
    {
        user: "What's his design process like?",
        assistant: "Grant validates the problem before he designs, then builds guardrails.\n\n- On Advertising Analytics he pushed to strip solution-first language from the brief [[ads-workshop]].\n- He ran 6 customer interviews and a FigJam synthesis before a 216-person survey [[ads-research]].\n- He focuses on failure states: moments where a product works but still leaves people confused [[about]]."
    },
    {
        user: "How does he use AI?",
        assistant: "In two ways.\n\n- At Microsoft he designs Copilot for Azure experiences, including a cost-management skill and a data-migration agent [[work-azure]].\n- He built BPM without writing code: AI agents write it from his plans, and automated tests keep the design system from drifting [[bpm-ai]]."
    },
    {
        user: "How does Grant work with stakeholders and teams?",
        assistant: "He brings people in early rather than presenting at the end.\n\n- On Advertising Analytics he ran a 60-minute brainstorming workshop so everyone had a voice in ideation, not just a sign-off [[ads-workshop]]."
    },
    {
        user: "What's his salary expectation?",
        assistant: "This site doesn't cover that. Grant can answer it directly at grantxyzou@gmail.com."
    },
    {
        user: "Is he open to relocating?",
        assistant: "This site doesn't cover that. Grant can answer it directly at grantxyzou@gmail.com."
    },
];

module.exports = { fewShotExamples };
