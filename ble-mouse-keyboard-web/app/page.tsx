'use client';
import { useEffect, useRef, useState } from 'react';
import { connect } from '@/lib/BleService';
import Mouse from '@/components/MouseControls';
import Keyboard from '@/components/KeyboardControls';

export default function Home() {
  const [session, setSession] = useState<Awaited<ReturnType<typeof connect>>>();
  const last = useRef<BluetoothDevice | undefined>(undefined);
  const [keyboard, setKeyboard] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [support, setSupport] = useState('');
  const [draft, setDraft] = useState('');
  useEffect(() => {
    if (!window.isSecureContext)
      setSupport('Open this controller over HTTPS or on localhost.');
    else if (!navigator.bluetooth)
      setSupport(
        'Use Chrome on Android or desktop, or Edge on desktop. On iPhone, use the native app.',
      );
  }, []);
  useEffect(() => () => session?.disconnect(), [session]);

  async function pair(retry: boolean) {
    setBusy(true);
    setError('');
    try {
      const link = await connect(
        () => {
          setSession(undefined);
          setError('Connection lost. Check the USB cable and reconnect.');
        },
        retry ? last.current : undefined,
      );
      last.current = link.device;
      setSession(link);
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'NotFoundError' && !retry))
        setError(
          'Could not connect. Close other Bluetooth controllers and try again.',
        );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <header>
        <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
          <rect width="40" height="40" rx="13" fill="#70ead0" />
          <path d="M11 9L30 20L22 22L19 31Z" fill="#10222b" />
          <path
            d="M23 9Q29 10 31 15"
            stroke="#10222b"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
        <h1>Mouse &amp; Keyboard</h1>
        {session && (
          <button
            className="quiet"
            onClick={() => {
              setSession(undefined);
              setError('');
            }}
          >
            Disconnect
          </button>
        )}
      </header>
      {error && <p role="alert">{error}</p>}
      {!session ? (
        <section className="pair">
          <svg
            viewBox="0 0 300 110"
            width="100%"
            height="110"
            fill="none"
            strokeWidth="3"
            stroke="#70ead0"
            aria-hidden="true"
          >
            <rect x="28" y="12" width="49" height="84" rx="11" />
            <path d="M47 86h12" />
            <path d="M46 41l14 14-8 7V34l8 7-14 14" />
            <path strokeDasharray="2 9" strokeLinecap="round" d="M94 53h80" />
            <rect x="190" y="20" width="90" height="59" rx="6" />
            <path d="M235 79v12m-20 0h40" />
            <path d="M225 36l21 13-9 2-3 10z" fill="#70ead0" />
          </svg>
          <h2>Connect to your computer</h2>
          <p>
            Plug the Feather into the computer you want to control. Turn on
            Bluetooth here, then choose <strong>MouseAndKeyboard</strong>.
          </p>
          {support ? (
            <p role="alert">{support}</p>
          ) : (
            <>
              <button
                className="primary"
                disabled={busy}
                onClick={() => pair(!!last.current)}
              >
                {busy
                  ? 'Connecting…'
                  : last.current
                    ? 'Reconnect'
                    : 'Connect via Bluetooth'}
              </button>
              {last.current && (
                <button disabled={busy} onClick={() => pair(false)}>
                  Choose another device
                </button>
              )}
            </>
          )}
        </section>
      ) : (
        <>
          <div className="connected" role="status">
            ● Connected · MouseAndKeyboard
          </div>
          <nav aria-label="Controls">
            {['Mouse', 'Keyboard'].map((label, i) => (
              <button
                key={label}
                aria-pressed={keyboard === !!i}
                onClick={() => setKeyboard(!!i)}
              >
                {label}
              </button>
            ))}
          </nav>
          {keyboard ? (
            <Keyboard
              controller={session.controller}
              draft={draft}
              change={setDraft}
            />
          ) : (
            <Mouse controller={session.controller} />
          )}
        </>
      )}
    </main>
  );
}
