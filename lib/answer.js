import { tokenize } from './search';

// हर chunk से वाक्य निकालकर, query के शब्दों से मिलते वाक्य चुनना।
// यह नया भाषा-जनरेशन नहीं है; जवाब सीधे डेटा के वाक्यों से बनता है।
export function buildAnswer(query, top, maxSentences = 4) {
  const qSet = new Set(tokenize(query));
  const candidates = [];

  top.forEach((chunk, idx) => {
    const ref = idx + 1;
    const sentences = chunk.text.split(/(?<=[।.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 15);
    for (const s of sentences) {
      const tokens = tokenize(s);
      const overlap = tokens.filter((t) => qSet.has(t)).length;
      if (overlap > 0) candidates.push({ text: s, ref, score: overlap / Math.sqrt(tokens.length || 1) });
    }
  });

  return candidates.sort((a, b) => b.score - a.score).slice(0, maxSentences);
}
