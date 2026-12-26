import { useState } from 'react';
import { Controller, keyRows } from '../../shared/controller';

export default function Keyboard({
  controller,
  draft,
  change,
}: {
  controller: Controller;
  draft: string;
  change: (text: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function run(command?: string) {
    setStatus('');
    setBusy(true);
    try {
      if (command) await controller.send(command);
      else {
        await controller.type(draft);
        change('');
        setStatus('Text sent');
      }
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Send failed');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <label htmlFor="draft">Type on the computer</label>
      <textarea
        id="draft"
        rows={3}
        maxLength={500}
        disabled={busy}
        value={draft}
        placeholder="Enter text here…"
        onChange={(e) => change(e.target.value)}
      />
      <button
        className="primary"
        disabled={busy || !draft}
        onClick={() => run()}
      >
        Send text
      </button>
      <div className="hint" role="status">
        {status || 'Each line break sends Enter. US keyboard layout.'}
      </div>
      {keyRows.map((row) => (
        <div className="row" key={row[0][0]}>
          {row.map(([label, command]) => (
            <button key={command} disabled={busy} onClick={() => run(command)}>
              {label}
            </button>
          ))}
        </div>
      ))}
    </section>
  );
}
