import { BLOOD_GROUPS, BOARDS, CAREERS, CLASSES, GENDERS, LOCATIONS, OTHER_CAREER, REFERRED, SEMESTERS } from '../lib/options';
import { isDropper, needsSemester, semestersFor, percentOf, readResult, sheetRequired } from '../lib/rules';
import { cleanPhone } from '../lib/validate';
import { Choice, Field, PhoneField, SelectField, TextArea, TextField, YesNo } from './ui';

const heading = (title, sub) => (
  <div className="stephead">
    <h2 tabIndex={-1} id="step-title">
      {title}
    </h2>
    {sub && <p>{sub}</p>}
  </div>
);

export function Step1({ f, set, errors, schools }) {
  return (
    <>
      {heading('About the student', 'Tell us who is joining.')}
      <TextField id="name" label="Student name" required value={f.name} onChange={set('name')} error={errors.name} autoComplete="name" placeholder="Full name" />
      <SelectField id="gender" label="Gender" required value={f.gender} onChange={set('gender')} options={GENDERS} error={errors.gender} />
      <SelectField id="cls" label="Class" required value={f.cls} onChange={set('cls')} options={CLASSES} error={errors.cls} />
      {needsSemester(f.cls) && <SelectField id="semester" label="Semester" required value={f.semester} onChange={set('semester')} options={SEMESTERS.filter((s) => semestersFor(f.cls).includes(Number(s.value)))} error={errors.semester} />}
      <TextField
        id="school"
        label="School"
        required
        value={f.school}
        onChange={set('school')}
        error={errors.school}
        list="school-list"
        placeholder="Start typing your school"
        hint="Not in the list? Just type the full name."
        autoComplete="off"
      />
      <datalist id="school-list">
        {schools.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <SelectField id="board" label="Board" required value={f.board} onChange={set('board')} options={BOARDS} error={errors.board} />
      <PhoneField id="phone" label="Student WhatsApp number" required value={f.phone} onChange={set('phone')} error={errors.phone} />
      <TextField id="email" label="Student email address" required type="email" value={f.email} onChange={set('email')} error={errors.email} autoComplete="email" placeholder="name@example.com" />
      <TextArea id="address" label="Address" required value={f.address} onChange={set('address')} error={errors.address} placeholder="House, area, town, PIN" />
      <SelectField id="blood" label="Blood group" optional value={f.blood} onChange={set('blood')} options={BLOOD_GROUPS} />
      <TextField id="hobby" label="Hobby" optional value={f.hobby} onChange={set('hobby')} placeholder="What do you enjoy?" />
    </>
  );
}

export function Step2({ f, set, errors }) {
  return (
    <>
      {heading('Parents', 'Fill in at least one parent completely: name, contact number and profession.')}
      {errors.parents && (
        <p className="err banner" role="alert">
          {errors.parents}
        </p>
      )}
      <section className="card" aria-label="Father">
        <h3>Father</h3>
        <TextField id="fatherName" label="Name" value={f.fatherName} onChange={set('fatherName')} error={errors.fatherName} placeholder="Father’s full name" />
        <PhoneField id="fatherPhone" label="Contact number" value={f.fatherPhone} onChange={set('fatherPhone')} error={errors.fatherPhone} />
        <TextField id="fatherJob" label="Profession" value={f.fatherJob} onChange={set('fatherJob')} />
      </section>
      <section className="card" aria-label="Mother">
        <h3>Mother</h3>
        <TextField id="motherName" label="Name" value={f.motherName} onChange={set('motherName')} error={errors.motherName} placeholder="Mother’s full name" />
        <PhoneField id="motherPhone" label="Contact number" value={f.motherPhone} onChange={set('motherPhone')} error={errors.motherPhone} />
        <TextField id="motherJob" label="Profession" value={f.motherJob} onChange={set('motherJob')} />
      </section>
    </>
  );
}

const shown = (name, phone) => {
  const n = name.trim() || 'No name added';
  const p = cleanPhone(phone);
  return `${n} · ${p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : 'No phone number added'}`;
};

export function Step3({ f, set, errors }) {
  return (
    <>
      {heading('Main contact', 'Which parent should we reach out to?')}
      <Choice name="main" checked={f.main === 'father'} onChange={() => set('main')('father')} title="Father" sub={shown(f.fatherName, f.fatherPhone)} />
      <Choice name="main" checked={f.main === 'mother'} onChange={() => set('main')('mother')} title="Mother" sub={shown(f.motherName, f.motherPhone)} />
      {errors.main && (
        <p className="err banner" role="alert">
          {errors.main}
        </p>
      )}
    </>
  );
}

export function Step4({ f, set, errors, file, fileBusy, fileNote, onFile, onClearFile }) {
  const dropper = isDropper(f.cls);
  const required = sheetRequired(f.cls);
  const r = readResult(f);
  const pct = percentOf(r);
  const showCalc = !dropper && f.mode === 'marks' && pct !== null && r.obtained >= 0 && r.obtained <= r.total;
  return (
    <>
      {heading('Academics', 'Your latest result helps us place you in the right batch.')}
      <fieldset className={'group' + (errors.result ? ' has-error' : '')}>
        <legend className="label">
          {dropper ? 'NEET marks obtained, last attempt' : 'Last exam result'}
          <span className="tag opt">Optional</span>
        </legend>
        {!dropper && (
          <div className="seg">
            <button type="button" className={'segbtn' + (f.mode === 'marks' ? ' on' : '')} aria-pressed={f.mode === 'marks'} onClick={() => set('mode')('marks')}>
              Marks
            </button>
            <button type="button" className={'segbtn' + (f.mode === 'pct' ? ' on' : '')} aria-pressed={f.mode === 'pct'} onClick={() => set('mode')('pct')}>
              Percentage
            </button>
          </div>
        )}
        {(dropper || f.mode === 'marks') && (
          <div className="outof">
            <input className="input" type="number" inputMode="decimal" aria-label="Marks obtained" placeholder="Marks obtained" value={f.obtained} onChange={(e) => set('obtained')(e.target.value)} />
            <span className="of">out of</span>
            {dropper ? (
              <div className="input fixed">720</div>
            ) : (
              <input className="input total" type="number" inputMode="decimal" aria-label="Total marks" placeholder="Total" value={f.total} onChange={(e) => set('total')(e.target.value)} />
            )}
          </div>
        )}
        {!dropper && f.mode === 'pct' && (
          <div className="outof">
            <input className="input" type="number" inputMode="decimal" aria-label="Percentage" placeholder="e.g. 82.5" value={f.pct} onChange={(e) => set('pct')(e.target.value)} />
            <div className="input fixed pctmark">%</div>
          </div>
        )}
        {showCalc && <p className="calc">Your percentage: {pct}%</p>}
        {errors.result && (
          <p className="err" role="alert">
            {errors.result}
          </p>
        )}
      </fieldset>

      <div className={'group' + (errors.file ? ' has-error' : '')}>
        <div className="label">
          {dropper ? 'NEET scorecard' : 'Last school or board marksheet'}
          <span className={'tag ' + (required ? 'req' : 'opt')}>{required ? 'Required' : 'Optional'}</span>
        </div>
        {file ? (
          <div className="filebox picked">
            <span className="fname">{file.name}</span>
            <span className="fsize">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
            <button type="button" className="linkbtn" onClick={onClearFile}>
              Remove
            </button>
          </div>
        ) : (
          <label className="filebox">
            <span className="fplus" aria-hidden="true">
              +
            </span>
            <span>{fileBusy ? 'Getting your file ready…' : 'Tap to add a PDF or photo'}</span>
            <span className="hint">PDF, JPG or PNG, up to 5 MB</span>
            <input type="file" accept=".pdf,image/jpeg,image/png" className="vh" onChange={(e) => onFile(e.target.files && e.target.files[0])} />
          </label>
        )}
        {fileNote && (
          <p className="err" role="alert">
            {fileNote}
          </p>
        )}
        {errors.file && !fileNote && (
          <p className="err" role="alert">
            {errors.file}
          </p>
        )}
      </div>
    </>
  );
}

export function Step5({ f, set, errors, toggleCareer }) {
  return (
    <>
      {heading('Preferences', 'Almost done.')}
      <fieldset className={'group' + (errors.careers ? ' has-error' : '')}>
        <legend className="label">
          Interested career<span className="req"> *</span>
          <span className="opt"> (pick all that apply)</span>
        </legend>
        {CAREERS.map((c) => (
          <Choice key={c.value} type="checkbox" name="career" checked={f.careers.includes(c.value)} onChange={() => toggleCareer(c.value)} title={c.value} sub={c.sub} />
        ))}
        {f.careers.includes(OTHER_CAREER) && (
          <TextField id="careerOther" label="Your career interest" required value={f.careerOther} onChange={set('careerOther')} error={errors.careerOther} placeholder="Type your career interest" />
        )}
        {errors.careers && (
          <p className="err" role="alert">
            {errors.careers}
          </p>
        )}
      </fieldset>
      <SelectField id="location" label="Preferred batch location" required value={f.location} onChange={set('location')} options={LOCATIONS} error={errors.location} />
      <TextField id="expectation" label="Your expectation about the result" optional value={f.expectation} onChange={set('expectation')} placeholder="e.g. 90% in boards" />
      <SelectField id="referred" label="Referred from whom" required value={f.referred} onChange={set('referred')} options={REFERRED} error={errors.referred} />
      <YesNo id="counselling" legend="Want any career counselling?" value={f.counselling} onChange={set('counselling')} error={errors.counselling} />
      <YesNo id="scholarship" legend="Want to apply for the scholarship test?" value={f.scholarship} onChange={set('scholarship')} error={errors.scholarship} />
      <div className={'group' + (errors.consent ? ' has-error' : '')} id="consent">
        <Choice type="checkbox" name="consent" checked={f.consent} onChange={() => set('consent')(!f.consent)} title="I am the parent or guardian, and I agree that Bio-Verse may store this information for admission purposes." />
        {errors.consent && (
          <p className="err" role="alert">
            {errors.consent}
          </p>
        )}
      </div>
    </>
  );
}
