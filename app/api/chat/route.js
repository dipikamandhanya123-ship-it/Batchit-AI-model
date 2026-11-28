import chunks from '../../../data/chunks.json';
import { search } from '../../../lib/search';
import { buildAnswer } from '../../../lib/answer';
import { verify } from '../../../lib/verify';

export const runtime = 'nodejs';

export async function POST(req) {
  const { query } = await req.json();
  if (!query || typeof query !== 'string') {
    return Response.json({ answer: [], sources: [], message: 'सवाल खाली है।' }, { status: 400 });
  }

  const top = search(query, chunks, 5);
  if (top.length === 0) {
    return Response.json({ answer: [], sources: [], message: 'डेटा में इससे मिलता कंटेंट नहीं मिला।' });
  }

  const draft = buildAnswer(query, top);
  const checked = verify(draft);

  return Response.json({
    answer: checked.kept.map((s) => ({ text: s.text, ref: s.ref })),
    sources: checked.usedRefs.map((ref) => ({ ref, source: top[ref - 1].source })),
    message: checked.kept.length === 0 ? 'जांच में कोई वाक्य सही नहीं पाया गया।' : undefined,
  });
}
