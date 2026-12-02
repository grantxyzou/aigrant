// Hand a question to the chat from anywhere on the page (the "Summarize" pills
// beside the write-up links). The chat opens and answers it, exactly as if the
// visitor had typed it. One event name, shared with ChatInterface.
export const ASK_EVENT = 'guide:ask'

export function askGuide(text) {
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: text }))
}
