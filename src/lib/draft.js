// A half-filled form survives a reload or a switch to another app. The file and the consent tick are never kept.

const KEY = 'bv-admission-draft-v1';

export const EMPTY = {
  name: '', gender: '', cls: '', semester: '', school: '', board: '', phone: '', email: '', address: '', blood: '', hobby: '',
  fatherName: '', fatherPhone: '', fatherJob: '', motherName: '', motherPhone: '', motherJob: '', main: '',
  mode: 'marks', obtained: '', total: '', pct: '',
  careers: [], careerOther: '', location: '', expectation: '', referred: '', counselling: '', scholarship: '', consent: false,
};

export function loadDraft() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object' || !d.form) return null;
    return { form: { ...EMPTY, ...d.form, consent: false }, step: Math.min(5, Math.max(1, Number(d.step) || 1)) };
  } catch {
    return null;
  }
}

export function saveDraft(form, step) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ form: { ...form, consent: false }, step }));
  } catch {
    /* private window or full storage: the form still works, it just will not be remembered */
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
