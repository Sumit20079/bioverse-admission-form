import { describe, expect, it } from 'vitest';
import { EMPTY } from '../src/lib/draft';
import { linksFor } from '../src/lib/links';
import { needsSemester, semestersFor, showsInstagram } from '../src/lib/rules';
import { buildPayload, validateStep } from '../src/lib/validate';

const L = { whatsapp: 'https://w', telegram: 'https://t', youtube: 'https://y', instagram: 'https://i', instagramTeacher: 'https://j' };
const keys = (cls, links = L) => linksFor(cls, links).map((x) => x.key);
const base = { ...EMPTY, name: 'Riya Das', gender: 'Female', school: 'Sample School', board: 'ICSE', phone: '9830012345', email: 'r@example.com', address: '12 Main Road, Habra' };

describe('links by class', () => {
  it('everyone gets WhatsApp, the Telegram bot and YouTube', () => {
    ['5', '8', '10', '11', '12', 'Dropper', '11+NEET', '12+NEET'].forEach((c) => expect(keys(c)).toEqual(expect.arrayContaining(['whatsapp', 'telegram', 'youtube'])));
  });
  it('Instagram only for 11, 12 and the droppers / NEET batches', () => {
    ['11', '12', 'Dropper', '11+NEET', '12+NEET'].forEach((c) => { expect(keys(c)).toContain('instagram'); expect(keys(c)).toContain('instagramTeacher'); });
    ['5', '6', '7', '8', '9', '10', ''].forEach((c) => { expect(keys(c)).not.toContain('instagram'); expect(keys(c)).not.toContain('instagramTeacher'); });
    expect(showsInstagram('9')).toBe(false);
  });
  it('a link that is not set is left out instead of showing a dead button', () => {
    expect(keys('12', { ...L, instagram: '', instagramTeacher: '' })).toEqual(['whatsapp', 'telegram', 'youtube']);
  });
});

describe('semester for 11, 12 and their NEET batches', () => {
  it('11 and 11+NEET choose 1 or 2; 12 and 12+NEET choose 3 or 4; others are not asked', () => {
    expect(semestersFor('11')).toEqual([1, 2]);
    expect(semestersFor('11+NEET')).toEqual([1, 2]);
    expect(semestersFor('12')).toEqual([3, 4]);
    expect(semestersFor('12+NEET')).toEqual([3, 4]);
    ['10', 'Dropper', '5', ''].forEach((c) => expect(needsSemester(c)).toBe(false));
  });
  it('step 1 refuses a missing semester, or one that belongs to the other class', () => {
    expect(validateStep(1, { ...base, cls: '11' }).semester).toBeTruthy();
    expect(validateStep(1, { ...base, cls: '11', semester: '3' }).semester).toBeTruthy();
    expect(validateStep(1, { ...base, cls: '11+NEET', semester: '2' }).semester).toBeUndefined();
    expect(validateStep(1, { ...base, cls: '12', semester: '1' }).semester).toBeTruthy();
    expect(validateStep(1, { ...base, cls: '12+NEET', semester: '4' }).semester).toBeUndefined();
    expect(validateStep(1, { ...base, cls: '9' }).semester).toBeUndefined();
  });
  it('is sent as a number, and as null for other classes', () => {
    const f = { ...base, cls: '12', semester: '4', fatherName: 'A', fatherPhone: '9830012346', fatherJob: 'x', main: 'father', mode: 'pct', pct: '80', careers: ['NEET'], location: 'Habra', referred: 'Friend', consent: true };
    expect(buildPayload(f, { elapsedMs: 5000 }).semester).toBe(4);
    expect(buildPayload({ ...f, cls: '9', semester: '' }, { elapsedMs: 5000 }).semester).toBeNull();
  });
});
