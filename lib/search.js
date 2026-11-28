// हिंदी के मात्रा-चिह्न (\p{M}) को शब्द का हिस्सा मानें
export function tokenize(text) {
  return (text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter((t) => t.length > 1);
}

// सरल BM25-जैसा स्कोर: हर chunk में query के शब्दों का वज़न, दुर्लभ शब्दों को ज़्यादा महत्व
export function search(query, chunks, k = 5) {
  const qTerms = [...new Set(tokenize(query))];
  if (qTerms.length === 0 || chunks.length === 0) return [];

  const docs = chunks.map((c) => {
    const tokens = tokenize(c.text);
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    return { chunk: c, tf, len: tokens.length || 1 };
  });

  const avgLen = docs.reduce((s, d) => s + d.len, 0) / docs.length;
  const N = docs.length;
  const k1 = 1.5;
  const b = 0.75;

  const scored = docs.map((d) => {
    let score = 0;
    for (const t of qTerms) {
      const f = d.tf.get(t) || 0;
      if (!f) continue;
      const df = docs.reduce((n, x) => n + (x.tf.has(t) ? 1 : 0), 0);
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avgLen)));
    }
    return { ...d.chunk, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
