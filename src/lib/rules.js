// Rules that depend on the class the student picked. Kept separate so they can be tested.

export const NEET_CLASSES = ['Dropper', '11+NEET', '12+NEET'];
// The marksheet / scorecard is optional for every class now; the list stays so it can be switched back on per class.
export const SHEET_REQUIRED_CLASSES = [];

// Class 11 and 12 (including their NEET batches) also say which semester they are in.
// 11 (and 11+NEET) is semester 1 or 2; 12 (and 12+NEET) is semester 3 or 4. Droppers and younger classes are not asked.
export const semestersFor = (cls) => (cls === '11' || cls === '11+NEET' ? [1, 2] : cls === '12' || cls === '12+NEET' ? [3, 4] : []);
export const needsSemester = (cls) => semestersFor(cls).length > 0;
// Instagram is shown only to the senior batches, so parents of younger students never see it.
export const SENIOR_CLASSES = ['11', '12', 'Dropper', '11+NEET', '12+NEET'];
export const showsInstagram = (cls) => SENIOR_CLASSES.includes(cls);

export const isDropper = (cls) => cls === 'Dropper';
export const sheetRequired = (cls) => SHEET_REQUIRED_CLASSES.includes(cls);
export const neetPreticked = (cls) => NEET_CLASSES.includes(cls);

// What the student typed for the result, as plain numbers: { obtained, total } or null while it is incomplete.
// Percentage is stored as "obtained out of 100"; a Dropper's NEET marks are out of 720.
export function readResult(form) {
  if (isDropper(form.cls)) {
    const obtained = parseFloat(form.obtained);
    return Number.isFinite(obtained) ? { obtained, total: 720 } : null;
  }
  if (form.mode === 'pct') {
    const pct = parseFloat(form.pct);
    return Number.isFinite(pct) ? { obtained: pct, total: 100 } : null;
  }
  const obtained = parseFloat(form.obtained);
  const total = parseFloat(form.total);
  return Number.isFinite(obtained) && Number.isFinite(total) ? { obtained, total } : null;
}

export function percentOf(result) {
  if (!result || !(result.total > 0)) return null;
  return Math.round((result.obtained / result.total) * 10000) / 100;
}
