// core/fields.js: the "Your details" questions, and how every question on the page is drawn and checked.
// Each module lists the keys it uses in `needs`; the form shows only the keys that the chosen items use.

window.Fields = (() => {
  const SUPERVISOR_EMAILS = {
    'Flip Cloete':       'philip.cloete@westerncape.gov.za',
    'Sebastian De Haan': 'sebastian.dehaan@westerncape.gov.za',
    'Paul Xafis':        'paul.xafis@westerncape.gov.za',
  };

  const SHARED = [
    { key: 'title', id: 'f-title', label: 'Title', optional: true, placeholder: 'None', options: ['Dr', 'Prof', 'Sr', 'Mr', 'Ms', 'Mrs'], autocomplete: 'honorific-prefix' },
    { key: 'name', id: 'f-name', label: 'First name', autocomplete: 'given-name' },
    { key: 'surname', id: 'f-surname', label: 'Surname', autocomplete: 'family-name' },
    { key: 'persal', id: 'f-persal', label: 'PERSAL number', digits: true, maxlength: 8 },
    { key: 'mpNumber', id: 'f-mp', label: 'Registration number', optional: true, placeholder: 'HPCSA, SANC or MP number' },
    { key: 'jobTitle', id: 'f-jobtitle', label: 'Job title', placeholder: 'Choose your job title', options: ['Intern', 'Nurse', 'Medical Officer', 'Registrar', 'Consultant'] },
    { key: 'department', id: 'f-department', label: 'Hospital department' },
    { key: 'mobile', id: 'f-mobile', label: 'Mobile number', format: 'mobile', digits: true, maxlength: 10, type: 'tel', placeholder: '10 digits, e.g. 0831234567', autocomplete: 'tel-national' },
    { key: 'email', id: 'f-email', label: 'Email address', format: 'email', type: 'email', autocomplete: 'email' },
    { key: 'supervisor', id: 'f-supervisor', label: 'Line supervisor', placeholder: 'Choose your supervisor', options: [...Object.keys(SUPERVISOR_EMAILS), ['Other', 'Someone else']] },
    { key: 'supervisorEmail', id: 'f-supervisor-email', label: 'Supervisor’s email address', format: 'email', type: 'email', autocomplete: 'off' },
    { key: 'supervisorFirst', id: 'f-supervisor-first', label: 'Supervisor’s first name', autocomplete: 'off' },
    { key: 'supervisorSurname', id: 'f-supervisor-surname', label: 'Supervisor’s surname', autocomplete: 'off' },
  ];

  const CHECKS = {
    mobile: [/^\d{10}$/, 'Enter all 10 digits, for example 0831234567.'],
    email: [/^[^\s@,;:?&<>()"]+@[^\s@,;:?&<>()"]+\.[^\s@,;:?&<>()".]+$/, 'Enter a full email address, for example name@example.com.'],
  };

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  function draw(field) {
    const control = el(field.options ? 'select' : 'input', { id: field.id });
    if (field.options) {
      if (field.placeholder) control.append(el('option', { value: '', textContent: field.placeholder }));
      field.options.forEach(o => {
        const [value, text] = Array.isArray(o) ? o : [o, o];
        control.append(el('option', { value, textContent: text }));
      });
    } else {
      control.type = field.type || 'text';
      if (field.placeholder) control.placeholder = field.placeholder;
      if (field.maxlength) control.maxLength = field.maxlength;
      if (field.digits) control.inputMode = 'numeric';
      if (field.inputmode) control.inputMode = field.inputmode;
      control.spellcheck = false;
    }
    if (field.value) control.value = field.value;
    control.setAttribute('autocomplete', field.autocomplete || 'off');
    if (field.uppercase) control.classList.add('uppercase');
    control.setAttribute('aria-describedby', `hint-${field.id} err-${field.id}`);

    const label = el('label', { htmlFor: field.id, textContent: field.label });
    label.append(el('span', { className: 'optional', id: `opt-${field.id}`, textContent: ' (optional)', hidden: !field.optional }));

    return el('div', { className: `field${field.wide ? ' wide' : ''}`, id: `field-${field.id}` },
      label,
      control,
      el('p', { className: 'hint', id: `hint-${field.id}`, textContent: field.hint || '', hidden: !field.hint }),
      el('p', { className: 'error', id: `err-${field.id}` }));
  }

  // Returns the problem in words, or '' when the answer is fine
  function problem(field, required) {
    const value = document.getElementById(field.id).value.trim();
    if (!value) {
      if (!required) return '';
      return field.options ? `Choose an option for “${field.label}”.` : `Fill in “${field.label}”.`;
    }
    const check = CHECKS[field.format];
    return check && !check[0].test(value) ? check[1] : '';
  }

  function showProblem(field, message) {
    const control = document.getElementById(field.id);
    document.getElementById(`err-${field.id}`).textContent = message;
    control.toggleAttribute('aria-invalid', !!message);
    if (message) control.setAttribute('aria-invalid', 'true');
  }

  return { SHARED, SUPERVISOR_EMAILS, el, draw, problem, showProblem };
})();
