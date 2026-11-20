export function Field({ id, label, required, optional, hint, error, children }) {
  return (
    <div className={'field' + (error ? ' has-error' : '')}>
      <label htmlFor={id} className="label">
        {label}
        {required && <span className="req"> *</span>}
        {optional && <span className="opt"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && (
        <p className="err" role="alert" id={id + '-err'}>
          {error}
        </p>
      )}
    </div>
  );
}

const aria = (id, error) => ({ 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? id + '-err' : undefined });

export function TextField({ id, label, value, onChange, error, required, optional, hint, type = 'text', inputMode, autoComplete, placeholder, maxLength, list }) {
  return (
    <Field id={id} label={label} required={required} optional={optional} hint={hint} error={error}>
      <input
        id={id}
        name={id}
        className="input"
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder}
        maxLength={maxLength}
        list={list}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...aria(id, error)}
      />
    </Field>
  );
}

export function PhoneField({ id, label, value, onChange, error, required, optional, hint }) {
  return (
    <Field id={id} label={label} required={required} optional={optional} hint={hint} error={error}>
      <div className="phone">
        <span className="prefix" aria-hidden="true">
          +91
        </span>
        <input
          id={id}
          name={id}
          className="input"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="10-digit number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...aria(id, error)}
        />
      </div>
    </Field>
  );
}

export function TextArea({ id, label, value, onChange, error, required, optional, placeholder, rows = 3 }) {
  return (
    <Field id={id} label={label} required={required} optional={optional} error={error}>
      <textarea id={id} name={id} className="input area" rows={rows} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} {...aria(id, error)} />
    </Field>
  );
}

export function SelectField({ id, label, value, onChange, options, error, required, optional, placeholder = 'Choose' }) {
  return (
    <Field id={id} label={label} required={required} optional={optional} error={error}>
      <select id={id} name={id} className="input select" value={value} onChange={(e) => onChange(e.target.value)} {...aria(id, error)}>
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

// Yes / No pair
export function YesNo({ id, legend, value, onChange, error }) {
  return (
    <fieldset className={'group' + (error ? ' has-error' : '')} id={id}>
      <legend className="label">
        {legend}
        <span className="req"> *</span>
      </legend>
      <div className="seg">
        {[
          ['yes', 'Yes'],
          ['no', 'No'],
        ].map(([v, l]) => (
          <button key={v} type="button" className={'segbtn' + (value === v ? ' on' : '')} aria-pressed={value === v} onClick={() => onChange(v)}>
            {l}
          </button>
        ))}
      </div>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

// A card with a real radio or checkbox inside, so keyboards and screen readers behave.
export function Choice({ type = 'radio', name, checked, onChange, title, sub, children }) {
  return (
    <label className={'choice' + (checked ? ' on' : '')}>
      <input type={type} name={name} checked={checked} onChange={onChange} />
      <span className={'mark ' + type} aria-hidden="true" />
      <span className="ctext">
        <span className="ctitle">{title}</span>
        {sub && <span className="csub">{sub}</span>}
        {children}
      </span>
    </label>
  );
}
