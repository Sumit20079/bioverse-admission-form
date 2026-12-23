import { describe, expect, it } from 'vitest';
import { EMPTY } from '../src/lib/draft';
import { percentOf, readResult, sheetRequired } from '../src/lib/rules';
import { buildPayload, cleanPhone, phoneOk, validateStep } from '../src/lib/validate';

const base = {
  ...EMPTY,
  name: 'Riya Das', gender: 'Female', cls: '8', school: 'Sample School A', board: 'ICSE',
  phone: '98300 12345', email: 'riya@example.com', address: '12 Main Road, Habra 743263',
  fatherName: 'Rakesh Das', fatherPhone: '9830012346', fatherJob: 'Teacher', main: 'father',
  mode: 'marks', obtained: '410', total: '500',
  careers: ['NEET'], location: 'Habra', referred: 'Friend', counselling: 'yes', scholarship: 'no', consent: true,
};

describe('phone numbers', () => {
  it('accepts the usual ways people type them', () => {
    expect(cleanPhone('+91 98300 12345')).toBe('9830012345');
    expect(cleanPhone('098300-12345')).toBe('9830012345');
    expect(phoneOk('9830012345')).toBe(true);
  });
  it('rejects short, long and non-mobile numbers', () => {
    expect(phoneOk('98300')).toBe(false);
    expect(phoneOk('12345678901')).toBe(false);
    expect(phoneOk('1830012345')).toBe(false);
  });
});

describe('result', () => {
  it('works out the percentage from marks', () => {
    expect(percentOf(readResult(base))).toBe(82);
  });
  it('percentage mode is stored as out of 100', () => {
    expect(readResult({ ...base, mode: 'pct', pct: '88.4' })).toEqual({ obtained: 88.4, total: 100 });
  });
  it('a Dropper enters NEET marks out of 720', () => {
    expect(readResult({ ...base, cls: 'Dropper', obtained: '540' })).toEqual({ obtained: 540, total: 720 });
    expect(percentOf({ obtained: 540, total: 720 })).toBe(75);
  });
  it('marksheet is optional for every class', () => {
    ['10', '11', '12', 'Dropper', '11+NEET', '12+NEET'].forEach((c) => expect(sheetRequired(c)).toBe(false));
    ['5', '6', '7', '8', '9'].forEach((c) => expect(sheetRequired(c)).toBe(false));
  });
});

describe('step checks', () => {
  it('a complete form has no errors on any step', () => {
    for (let s = 1; s <= 5; s++) expect(validateStep(s, base)).toEqual({});
  });
  it('step 1 flags the missing basics', () => {
    const e = validateStep(1, { ...EMPTY });
    expect(Object.keys(e).sort()).toEqual(['address', 'board', 'cls', 'email', 'gender', 'name', 'phone', 'school']);
  });
  it('step 2 needs one parent with name, phone and profession, and a phone needs a name', () => {
    expect(validateStep(2, { ...EMPTY }).parents).toBeTruthy();
    expect(validateStep(2, { ...EMPTY, fatherName: 'A', fatherPhone: '9830012346' }).parents).toBeTruthy();
    expect(validateStep(2, { ...EMPTY, fatherName: 'A', fatherPhone: '9830012346', fatherJob: 'Farmer' }).parents).toBeUndefined();
    expect(validateStep(2, { ...EMPTY, motherPhone: '9830012345' }).motherName).toBeTruthy();
  });
  it('step 3: the chosen parent must have a name and a phone', () => {
    expect(validateStep(3, { ...base, main: 'mother' }).main).toBeTruthy();
    expect(validateStep(3, { ...base, main: '' }).main).toBeTruthy();
    expect(validateStep(3, base)).toEqual({});
  });
  it('step 4: marks cannot beat the total, percentage stays within 100', () => {
    expect(validateStep(4, { ...base, obtained: '600' }).result).toBeTruthy();
    expect(validateStep(4, { ...base, mode: 'pct', pct: '101' }).result).toBeTruthy();
    expect(validateStep(4, { ...base, cls: 'Dropper', obtained: '721', file: {} }).result).toBeTruthy();
  });
  it('step 4: marks are optional for every class, but half-filled marks are still checked', () => {
    const blank = { ...base, obtained: '', total: '', pct: '' };
    for (const cls of ['5', '10', '12', '11+NEET', 'Dropper']) expect(validateStep(4, { ...blank, cls, file: {} }).result).toBeUndefined();
    expect(validateStep(4, { ...blank, mode: 'pct' }).result).toBeUndefined();
    expect(validateStep(4, { ...blank, obtained: '400' }).result).toBeTruthy();
    expect(validateStep(4, { ...blank, mode: 'pct', pct: '101' }).result).toBeTruthy();
    expect(validateStep(4, { ...blank, cls: 'Dropper', obtained: '721', file: {} }).result).toBeTruthy();
  });
  it('blank marks go to the database as null', () => {
    const p = buildPayload({ ...base, obtained: '', total: '', pct: '' }, { marksheetPath: '', elapsedMs: 9000, website: '' });
    expect(p.result_obtained).toBeNull();
    expect(p.result_total).toBeNull();
    expect(buildPayload(base, { marksheetPath: '', elapsedMs: 9000, website: '' }).result_obtained).toBe(410);
  });
  it('step 4: no class needs a marksheet', () => {
    for (const cls of ['8', '10', '12', '11+NEET', 'Dropper']) expect(validateStep(4, { ...base, cls }).file).toBeUndefined();
    expect(validateStep(4, { ...base, cls: '10', file: {} }).file).toBeUndefined();
    expect(validateStep(4, base).file).toBeUndefined();
  });
  it('step 5: Other needs text, consent must be ticked', () => {
    expect(validateStep(5, { ...base, careers: ['Other'] }).careerOther).toBeTruthy();
    expect(validateStep(5, { ...base, consent: false }).consent).toBeTruthy();
    expect(validateStep(5, { ...base, careers: [] }).careers).toBeTruthy();
  });
});

describe('what is sent to the database', () => {
  it('matches the shape submit_application expects', () => {
    const p = buildPayload(base, { marksheetPath: '', elapsedMs: 12345.6, website: '' });
    expect(p).toMatchObject({
      student_name: 'Riya Das', class: '8', student_phone: '9830012345', father_phone: '9830012346', mother_phone: '',
      main_contact: 'father', result_obtained: 410, result_total: 500, careers: ['NEET'], batch_location: 'Habra',
      wants_counselling: true, wants_scholarship: false, consent: true, website: '', elapsed_ms: 12346,
    });
  });
  it('"Not decided yet" is sent on its own', () => {
    const p = buildPayload({ ...base, careers: ['NEET', 'Not decided yet'] }, { elapsedMs: 5000 });
    expect(p.careers).toEqual(['Not decided yet']);
  });
});
