const WHATSAPP = import.meta.env.VITE_WHATSAPP_CHANNEL_URL;

export default function Done({ id }) {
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
            <path d="M5 12.5l4.5 4.5L19 7.5" />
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
        </div>
        <div className="links">
          {WHATSAPP && (
            <a className="btn primary" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
              Join our WhatsApp channel
            </a>
          )}
          <a className="btn ghost" href="https://instagram.com/bio_verse.official" target="_blank" rel="noopener noreferrer">
            Instagram @bio_verse.official
          </a>
          <a className="btn ghost" href="https://instagram.com/mrbio_360" target="_blank" rel="noopener noreferrer">
            Instagram @mrbio_360
          </a>
        </div>
      </main>
    </div>
  );
}
