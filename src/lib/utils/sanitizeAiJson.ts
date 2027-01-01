/**
 * BUG-15: Resilient sanitizer for JSON pasted from mobile ChatGPT / Gemini /
 * Claude apps where markdown Copy buttons escape `[`, `]`, `{`, `}`, and `"`.
 */
export function sanitizeAiJsonInput(raw: string): string {
  let text = raw.trim();
  if (!text) return '';

  // 1. Strip markdown code fences if present
  const fenced = /```(?:json)?\s*([\s\S]*?)\s*```/i.exec(text);
  if (fenced) {
    text = fenced[1].trim();
  }

  // 2. Unescape markdown-escaped structural tokens first (\[, \], \{, \}, \_)
  text = text
    .replace(/\\+\[/g, '[')
    .replace(/\\+\]/g, ']')
    .replace(/\\+\{/g, '{')
    .replace(/\\+\}/g, '}')
    .replace(/\\+_/g, '_');

  // 3. Normalize curly smart quotes
  text = text.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");

  // 4. Extract outermost { ... } block (strips AI intro/outro chatter)
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    text = text.slice(firstBrace, lastBrace + 1);
  }

  // 5. If the whole payload has escaped JSON quotes (e.g. {\"events\": [{\"title\": \"...\"}]}),
  // unescape \" -> " safely so JSON.parse succeeds cleanly.
  if (/\{\s*\\"/.test(text) || /\\":\s*/.test(text)) {
    text = text.replace(/\\"/g, '"');
  }

  // 6. Strip trailing commas before } or ]
  text = text.replace(/,\s*([}\]])/g, '$1');

  return text.trim();
}
