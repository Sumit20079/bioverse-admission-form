import { useEffect, useMemo, useRef, useState } from 'react';
import { submitApplication, loadSchools } from './lib/api';
import { prepareFile } from './lib/compress';
import { clearDraft, EMPTY, loadDraft, saveDraft } from './lib/draft';
import { NOT_DECIDED, STEP_NAMES } from './lib/options';
import { neetPreticked, semestersFor } from './lib/rules';
import { buildPayload, fileProblem, validateStep } from './lib/validate';
import { Step1, Step2, Step3, Step4, Step5 } from './components/steps';
import Done from './components/Done';

const TOTAL = 5;
const clearsResult = ['mode', 'obtained', 'total', 'pct', 'cls'];

export default function App() {
  const draft = useMemo(loadDraft, []);
  const [f, setF] = useState(draft ? draft.form : EMPTY);
  const [step, setStep] = useState(draft ? draft.step : 1);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [fileBusy, setFileBusy] = useState(false);
  const [fileNote, setFileNote] = useState('');
  const [schools, setSchools] = useState([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [doneId, setDoneId] = useState('');
  const [doneCls, setDoneCls] = useState('');
  const [restored, setRestored] = useState(Boolean(draft && (draft.step > 1 || draft.form.name)));
  // someone coming back to a saved draft has plainly already spent time on the form
  const startedAt = useRef(performance.now() - (draft ? 60000 : 0));
  const honeypot = useRef(null);

  useEffect(() => {
    let alive = true;
    loadSchools().then((s) => alive && setSchools(s));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!doneId) saveDraft(f, step);
  }, [f, step, doneId]);

  // new step: back to the top, and focus the heading so screen readers announce it
  useEffect(() => {
    window.scrollTo(0, 0);
    const h = document.getElementById('step-title');
    if (h) h.focus({ preventScroll: true });
  }, [step, doneId]);

  const clearError = (key) =>
    setErrors((e) => {
      const n = { ...e };
      delete n[key];
      if (clearsResult.includes(key)) delete n.result;
      if (key === 'fatherName' || key === 'motherName' || key === 'fatherPhone' || key === 'motherPhone') delete n.parents;
      if (key === 'fatherName' || key === 'motherName' || key === 'fatherPhone' || key === 'motherPhone') delete n.main;
      return n;
    });

  const set = (key) => (value) => {
    setF((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'cls' && !semestersFor(value).includes(Number(prev.semester))) next.semester = '';
      if (key === 'cls' && neetPreticked(value) && !prev.careers.includes('NEET')) {
        next.careers = ['NEET', ...prev.careers.filter((c) => c !== NOT_DECIDED)];
      }
      return next;
    });
    clearError(key);
    if (key === 'cls') {
      clearError('careers');
      clearError('file');
    }
  };

  const toggleCareer = (label) => {
    setF((prev) => {
      let c = prev.careers.slice();
      if (label === NOT_DECIDED) c = c.includes(label) ? [] : [label];
      else {
        c = c.filter((x) => x !== NOT_DECIDED);
        c = c.includes(label) ? c.filter((x) => x !== label) : [...c, label];
      }
      return { ...prev, careers: c };
    });
    clearError('careers');
    clearError('careerOther');
  };

  const onFile = async (picked) => {
    setFileNote('');
    if (!picked) return;
    const problem = fileProblem(picked);
    if (problem) {
      setFileNote(problem);
      return;
    }
    setFileBusy(true);
    try {
      setFile(await prepareFile(picked));
      clearError('file');
    } catch (e) {
      setFileNote(e.message || 'We could not use that file. Please try another.');
    } finally {
      setFileBusy(false);
    }
  };

  const showErrors = (errs) => {
    setErrors(errs);
    requestAnimationFrame(() => {
      const el = document.querySelector('.has-error input, .has-error select, .has-error textarea, .has-error .segbtn, .err.banner, .has-error .filebox');
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        if (el.focus) el.focus({ preventScroll: true });
      }
    });
  };

  const submit = async () => {
    for (let s = 1; s <= TOTAL; s++) {
      const errs = validateStep(s, { ...f, file });
      if (Object.keys(errs).length) {
        setStep(s);
        showErrors(errs);
        return;
      }
    }
    setSending(true);
    setSendError('');
    try {
      const id = await submitApplication(
        (marksheetPath) => buildPayload(f, { marksheetPath, elapsedMs: performance.now() - startedAt.current, website: honeypot.current ? honeypot.current.value : '' }),
        file,
      );
      clearDraft();
      setDoneCls(f.cls);
      setDoneId(id);
    } catch (e) {
      setSendError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const next = () => {
    if (sending) return;
    const errs = validateStep(step, { ...f, file });
    if (Object.keys(errs).length) return showErrors(errs);
    setErrors({});
    if (step === TOTAL) return submit();
    if (step === 2 && !f.main) {
      const hasF = f.fatherName.trim() && !f.motherName.trim();
      const hasM = f.motherName.trim() && !f.fatherName.trim();
      if (hasF) setF((p) => ({ ...p, main: 'father' }));
      if (hasM) setF((p) => ({ ...p, main: 'mother' }));
    }
    setStep(step + 1);
  };

  const startOver = () => {
    clearDraft();
    setF(EMPTY);
    setStep(1);
    setFile(null);
    setFileNote('');
    setErrors({});
    setRestored(false);
  };

  const back = () => {
    setErrors({});
    setSendError('');
    setStep(Math.max(1, step - 1));
  };

  if (doneId) return <Done id={doneId} cls={doneCls} />;

  const props = { f, set, errors };
  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" />
            <path d="M5 19c3-4 6-7 10-9" />
          </svg>
          <span className="wordmark">BIO-VERSE</span>
          <span className="sub">Admission form</span>
        </div>
        <div className="steprow">
          <span>{STEP_NAMES[step - 1]}</span>
          <span>
            Step {step} of {TOTAL}
          </span>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={TOTAL} aria-valuenow={step} aria-label="Form progress">
          <div className="bar" style={{ width: `${(step / TOTAL) * 100}%` }} />
        </div>
      </header>

      <main className="body">
        {restored && (
          <div className="restored" role="status">
            <span>Welcome back. We saved your answers on this phone. Your marksheet isn&apos;t saved, so you&apos;ll need to add it again.</span>
            <button type="button" className="link" onClick={startOver}>
              Start over
            </button>
          </div>
        )}
        <form noValidate onSubmit={(e) => e.preventDefault()} key={step} className="stepin">
          {step === 1 && <Step1 {...props} schools={schools} />}
          {step === 2 && <Step2 {...props} />}
          {step === 3 && <Step3 {...props} />}
          {step === 4 && <Step4 {...props} file={file} fileBusy={fileBusy} fileNote={fileNote} onFile={onFile} onClearFile={() => setFile(null)} />}
          {step === 5 && <Step5 {...props} toggleCareer={toggleCareer} />}

          {/* Invisible to people. Bots tend to fill every field, and the database rejects any form where this is filled. */}
          <div className="hp" aria-hidden="true">
            <label>
              Website
              <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          {sendError && (
            <p className="err banner" role="alert">
              {sendError}
            </p>
          )}
        </form>
      </main>

      <footer className="bar-bottom">
        {step > 1 && (
          <button type="button" className="btn ghost" onClick={back} disabled={sending}>
            Back
          </button>
        )}
        <button type="button" className="btn primary" onClick={next} disabled={sending || fileBusy}>
          {sending ? 'Sending…' : step === TOTAL ? 'Submit' : 'Next'}
        </button>
      </footer>
    </div>
  );
}
