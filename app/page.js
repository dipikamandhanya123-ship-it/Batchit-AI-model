'use client';
import { useState } from 'react';

export default function Page() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: 'bot', ...data }]);
    } catch {
      setMessages((m) => [...m, { role: 'bot', answer: [], message: 'कनेक्शन में समस्या आई।' }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: 16, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <h1 style={{ fontSize: 22 }}>बातचीत एआई</h1>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ margin: '12px 0', padding: 12, borderRadius: 10, background: m.role === 'user' ? '#dbeafe' : '#fff', border: '1px solid #e5e7eb' }}>
            {m.role === 'user' ? (
              <div>{m.text}</div>
            ) : (
              <div>
                {m.answer && m.answer.length > 0 ? (
                  m.answer.map((s, j) => (
                    <p key={j} style={{ margin: '6px 0' }}>
                      {s.text} <sup>[{s.ref}]</sup>
                    </p>
                  ))
                ) : (
                  <p>{m.message || 'इस सवाल का भरोसेमंद जवाब डेटा में नहीं मिला।'}</p>
                )}
                {m.sources && m.sources.length > 0 && (
                  <ol style={{ fontSize: 13, color: '#555', paddingLeft: 18 }}>
                    {m.sources.map((s) => (
                      <li key={s.ref}>{s.source}</li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>
        ))}
        {busy && <div style={{ color: '#666' }}>खोज रहा हूं...</div>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} style={{ display: 'flex', gap: 8, paddingTop: 12 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="सवाल लिखें" style={{ flex: 1, padding: 12, borderRadius: 8, border: '1px solid #ccc', fontSize: 16 }} />
        <button type="submit" disabled={busy} style={{ padding: '0 18px', borderRadius: 8, border: 0, background: '#111', color: '#fff', fontSize: 16 }}>भेजें</button>
      </form>
    </main>
  );
}
