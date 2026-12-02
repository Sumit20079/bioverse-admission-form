import { useState } from 'react';

import { linksFor } from '../lib/links';

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const t = document.createElement('textarea');
      t.value = text;
      t.setAttribute('readonly', '');
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(t);
      return ok;
    } catch {
      return false;
    }
  }
}

export default function Done({ id, cls }) {
  const [copied, setCopied] = useState('');
  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" />
            <path d="M5 19c3-4 6-7 10-9" />
          </svg>
          <span className="wordmark">BIO-VERSE</span>
        </div>
      </header>
      <main className="body done">
        <div className="tick" aria-hidden="true">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path className="tickpath" pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h1 id="step-title" tabIndex={-1}>
          Welcome to Bio-Verse
        </h1>
        <p className="lead">Your application has been received. Please keep your admission ID safe.</p>
        <div className="idbox">
          <div className="idlabel">Admission ID</div>
          <div className="idvalue" data-testid="admission-id">
            {id}
          </div>
          <button
            type="button"
            className="copyid"
            onClick={async () => {
              setCopied((await copy(id)) ? 'yes' : 'no');
              setTimeout(() => setCopied(''), 2500);
            }}
          >
            {copied === 'yes' ? 'Copied ✓' : copied === 'no' ? 'Press and hold the ID to copy' : 'Copy ID'}
          </button>
        </div>
        <div className="links" data-testid="links">
          {linksFor(cls).map((l, i) => (
            <a key={l.key} className={'btn ' + (i === 0 ? 'primary' : 'ghost')} href={l.href} target="_blank" rel="noopener noreferrer">
              <svg className="lico" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={l.icon} />
              </svg>
              <span>{l.label}</span>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
