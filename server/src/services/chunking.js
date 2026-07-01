/**
 * Splits text into overlapping chunks suitable for embedding + retrieval.
 * Tries to break on paragraph/sentence boundaries rather than mid-word.
 */
export function chunkText(text, { chunkSize = 800, overlap = 150 } = {}) {
  const clean = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (clean.length <= chunkSize) return [clean];

  const chunks = [];
  let start = 0;

  while (start < clean.length) {
    let end = Math.min(start + chunkSize, clean.length);

    if (end < clean.length) {
      // Prefer to break at a paragraph, then sentence, then space
      const slice = clean.slice(start, end);
      const lastPara = slice.lastIndexOf('\n\n');
      const lastSentence = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('.\n'));
      const lastSpace = slice.lastIndexOf(' ');

      if (lastPara > chunkSize * 0.5) {
        end = start + lastPara;
      } else if (lastSentence > chunkSize * 0.5) {
        end = start + lastSentence + 1;
      } else if (lastSpace > chunkSize * 0.5) {
        end = start + lastSpace;
      }
    }

    const chunk = clean.slice(start, end).trim();
    if (chunk) chunks.push(chunk);

    start = end - overlap;
    if (start <= 0 || end >= clean.length) start = end;
  }

  return chunks;
}
