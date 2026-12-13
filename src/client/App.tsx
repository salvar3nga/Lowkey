import { useEffect, useState } from 'react';

export function App() {
  const [serverStatus, setServerStatus] = useState('…');

  useEffect(() => {
    fetch('/api/health')
      .then((response) => response.text())
      .then(setServerStatus)
      .catch(() => setServerStatus('unreachable'));
  }, []);

  return (
    <main>
      <h1>Lowkey</h1>
      <p>Server: {serverStatus}</p>
    </main>
  );
}
