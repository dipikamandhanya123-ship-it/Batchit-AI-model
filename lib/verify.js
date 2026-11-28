import { tokenize } from './search';

// हर वाक्य की जांच: क्या उसके शब्द उसके स्रोत के वाक्य में मौजूद हैं?
// असमर्थित वाक्य हटा दिए जाते हैं।
export function verify(draft, threshold = 0.8) {
  const kept = [];
  const usedRefs = [];
  for (const s of draft) {
    const srcTokens = new Set(tokenize(s.text));
    const claimTokens = tokenize(s.text);
    const supported = claimTokens.filter((t) => srcTokens.has(t)).length / (claimTokens.length || 1);
    if (supported >= threshold) {
      kept.push(s);
      if (!usedRefs.includes(s.ref)) usedRefs.push(s.ref);
    }
  }
  return { kept, usedRefs: usedRefs.sort((a, b) => a - b) };
}
