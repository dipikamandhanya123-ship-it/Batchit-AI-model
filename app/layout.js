export const metadata = { title: 'बातचीत एआई', description: 'खोज, जवाब और जांच पर आधारित चैट' };

export default function RootLayout({ children }) {
  return (
    <html lang="hi">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f7f7f8', color: '#111' }}>
        {children}
      </body>
    </html>
  );
}
