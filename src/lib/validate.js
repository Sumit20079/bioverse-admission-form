import { NOT_DECIDED, OTHER_CAREER } from './options';
import { isDropper, needsSemester, readResult, semestersFor, sheetRequired } from './rules';

// "+91 98300 12345", "098300-12345" and "9830012345" are all the same number.
export function cleanPhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
}
export const phoneOk = (raw) => /^[6-9]\d{9}$/.test(cleanPhone(raw));
const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());
const has = (s) => String(s || '').trim().length > 0;

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

// Errors for one step: { fieldName: 'message' }. Empty object means the step is fine.
export function validateStep(step, f) {
  const e = {};

  if (step === 1) {
    if (!has(f.name) || f.name.trim().length < 2) e.name = 'Please enter the student’s full name.';
    if (!f.gender) e.gender = 'Please choose one.';
    if (!f.cls) e.cls = 'Please choose the class.';
    if (needsSemester(f.cls) && !semestersFor(f.cls).includes(Number(f.semester))) e.semester = 'Please choose the semester.';
    if (!has(f.school) || f.school.trim().length < 2) e.school = 'Please enter the school name.';
    if (!f.board) e.board = 'Please choose the board.';
    if (!phoneOk(f.phone)) e.phone = 'Enter a 10-digit mobile number.';
    if (!emailOk(f.email)) e.email = 'Enter a valid email address.';
    if (!has(f.address) || f.address.trim().length < 5) e.address = 'Please enter the full address.';
  }

  if (step === 2) {
    const complete = (n, p, j) => has(n) && phoneOk(p) && has(j);
    if (!complete(f.fatherName, f.fatherPhone, f.fatherJob) && !complete(f.motherName, f.motherPhone, f.motherJob)) {
      e.parents = 'Please fill in the name, contact number and profession of at least one parent.';
    }
    if (has(f.fatherPhone) && !phoneOk(f.fatherPhone)) e.fatherPhone = 'Enter a 10-digit mobile number.';
    if (has(f.motherPhone) && !phoneOk(f.motherPhone)) e.motherPhone = 'Enter a 10-digit mobile number.';
    if (has(f.fatherPhone) && !has(f.fatherName)) e.fatherName = 'Please add the father’s name too.';
    if (has(f.motherPhone) && !has(f.motherName)) e.motherName = 'Please add the mother’s name too.';
  }

  if (step === 3) {
    if (!f.main) e.main = 'Please choose one.';
    else {
      const name = f.main === 'father' ? f.fatherName : f.motherName;
      const phone = f.main === 'father' ? f.fatherPhone : f.motherPhone;
      if (!has(name) || !phoneOk(phone)) {
        e.main = `We need ${f.main === 'father' ? 'the father’s' : 'the mother’s'} name and phone number. Please go back and add them, or choose the other parent.`;
      }
    }
  }

  if (step === 4) {
    // Marks are optional for every class: leave them blank, or fill them in properly.
    const r = readResult(f);
    const active = isDropper(f.cls) ? [f.obtained] : f.mode === 'pct' ? [f.pct] : [f.obtained, f.total];
    const typed = active.some((v) => String(v ?? '').trim() !== '');
    if (typed) {
      if (isDropper(f.cls)) {
        if (!r) e.result = 'Enter the NEET marks you got, or leave this blank.';
        else if (r.obtained < 0 || r.obtained > 720) e.result = 'NEET marks must be between 0 and 720.';
      } else if (f.mode === 'pct') {
        if (!r) e.result = 'Enter your percentage, or leave this blank.';
        else if (r.obtained < 0 || r.obtained > 100) e.result = 'Percentage must be between 0 and 100.';
      } else if (!r) {
        e.result = 'Enter the marks you got and the total marks, or leave both blank.';
      } else if (r.total <= 0) {
        e.result = 'Total marks must be more than 0.';
      } else if (r.obtained < 0 || r.obtained > r.total) {
        e.result = 'Marks obtained cannot be more than the total.';
      }
    }
    if (sheetRequired(f.cls) && !f.file) {
      e.file = isDropper(f.cls) ? 'Please add your NEET scorecard.' : 'Please add your last marksheet.';
    }
  }

  if (step === 5) {
    if (!f.careers.length) e.careers = 'Pick at least one.';
    if (f.careers.includes(OTHER_CAREER) && !has(f.careerOther)) e.careerOther = 'Please type your career interest.';
    if (!f.location) e.location = 'Please choose a location.';
    if (!f.referred) e.referred = 'Please choose one.';
    if (!f.counselling) e.counselling = 'Please choose Yes or No.';
    if (!f.scholarship) e.scholarship = 'Please choose Yes or No.';
    if (!f.consent) e.consent = 'Please tick this box to continue.';
  }

  return e;
}

export function fileProblem(file) {
  if (!file) return '';
  if (!FILE_TYPES.includes(file.type)) return 'Please choose a PDF, JPG or PNG file.';
  return '';
}

// Turn the form into exactly what submit_application() in the database expects.
export function buildPayload(f, { marksheetPath, elapsedMs, website }) {
  const r = readResult(f);
  const careers = f.careers.includes(NOT_DECIDED) ? [NOT_DECIDED] : f.careers;
  return {
    student_name: f.name.trim(),
    gender: f.gender,
    class: f.cls,
    semester: needsSemester(f.cls) ? Number(f.semester) : null,
    school: f.school.trim(),
    board: f.board,
    student_phone: cleanPhone(f.phone),
    student_email: f.email.trim(),
    address: f.address.trim(),
    blood_group: f.blood || '',
    hobby: f.hobby.trim(),
    father_name: f.fatherName.trim(),
    father_phone: has(f.fatherPhone) ? cleanPhone(f.fatherPhone) : '',
    father_profession: f.fatherJob.trim(),
    mother_name: f.motherName.trim(),
    mother_phone: has(f.motherPhone) ? cleanPhone(f.motherPhone) : '',
    mother_profession: f.motherJob.trim(),
    main_contact: f.main,
    result_obtained: r ? r.obtained : null,
    result_total: r ? r.total : null,
    marksheet_path: marksheetPath || '',
    careers,
    career_other: careers.includes(OTHER_CAREER) ? f.careerOther.trim() : '',
    batch_location: f.location,
    result_expectation: f.expectation.trim(),
    referred_from: f.referred,
    wants_counselling: f.counselling === 'yes',
    wants_scholarship: f.scholarship === 'yes',
    consent: !!f.consent,
    website: website || '',
    elapsed_ms: Math.round(elapsedMs),
  };
}
