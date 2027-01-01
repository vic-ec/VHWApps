// core/app.js: module registry and page flow.
//   Board (pick items)  ->  form (only the questions those items use)  ->  pack (files and emails)
// Everything typed stays in this page. Every question is drawn once and shown or hidden, so
// answers survive when someone changes what they picked.

window.App = (() => {
  const { el, draw, problem, showProblem, SHARED, SUPERVISOR_EMAILS } = window.Fields;
  const modules = [];
  const chosen = new Set();
  const $ = (id) => document.getElementById(id);
  const value = (id) => $(id)?.value.trim() || '';
  const icon = (name) => {
    const span = el('span', { className: 'icon' });
    span.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`;
    return span;
  };

  // A help file for a website, where there is one
  const guide = (m) => (m.link.guide
    ? [el('p', {}, el('a', { href: m.link.guide.url, target: '_blank', rel: 'noopener', textContent: m.link.guide.label }))]
    : []);

  const picked = () => modules.filter(m => chosen.has(m.id));
  const pickedForms = () => picked().filter(m => !m.link);
  const pickedLinks = () => picked().filter(m => m.link);

  // ── Which questions apply ──

  function sharedKeys(mods) {
    const keys = new Set(mods.flatMap(m => m.needs));
    if (keys.has('supervisor') && value('f-supervisor') === 'Other') {
      keys.add('supervisorFirst').add('supervisorSurname');
    }
    return keys;
  }

  // [{ field, required }] in page order, for one module or for everything chosen
  function questions(mods) {
    const keys = sharedKeys(mods);
    const forced = new Set(mods.flatMap(m => (m.requiresToo ? m.requiresToo(value) : [])));
    return [
      ...SHARED.filter(f => keys.has(f.key)).map(f => ({ field: f, required: !f.optional || forced.has(f.key) })),
      ...mods.flatMap(m => m.extraFields.map(f => ({ field: f, required: !f.optional }))),
    ];
  }

  function collect(mods) {
    const keys = sharedKeys(mods);
    // Answers a form doesn't ask for, but adds when another chosen form does
    const onPage = sharedKeys(pickedForms());
    const extra = new Set(mods.flatMap(m => m.uses || []).filter(k => onPage.has(k)));
    SHARED.filter(f => extra.has(f.key) && !problem(f, false)).forEach(f => keys.add(f.key));
    const data = Object.fromEntries(SHARED.map(f => [f.key, keys.has(f.key) ? value(f.id) : '']));
    if (data.supervisor === 'Other') data.supervisor = `${data.supervisorFirst} ${data.supervisorSurname}`.trim();
    return data;
  }

  // The answers each form had when its file or email was last opened, to notice later changes.
  // Kept in this page only, like everything else.
  const made = new Map();
  const answers = (m) => JSON.stringify(questions([m]).map(q => [q.field.id, value(q.field.id)]));

  // ── Building the page ──

  const inList = (list) => modules.filter(m => (list === 'links') === !!m.link);

  function buildBoard() {
    modules.forEach(m => {
      const box = el('input', { type: 'checkbox', id: `pick-${m.id}` });
      box.addEventListener('change', () => {
        box.checked ? chosen.add(m.id) : chosen.delete(m.id);
        update();
      });
      const row = el('label', { className: 'row' }, box, icon(m.icon),
        el('span', { className: 'row-text' },
          el('strong', {}, m.title, ...(m.means ? [' ', el('span', { className: 'means', textContent: `(${m.means})` })] : [])),
          el('span', { textContent: m.summary })),
        el('span', { className: 'tick' }));
      $(m.link ? 'board-links' : 'board-forms').append(row);
    });
    ['forms', 'links'].forEach(list => $(`pick-all-${list}`).addEventListener('change', (e) => {
      inList(list).forEach(m => (e.target.checked ? chosen.add(m.id) : chosen.delete(m.id)));
      update();
    }));
  }

  function buildForm() {
    $('shared-fields').append(...SHARED.map(draw));

    modules.forEach(m => {
      if (m.link) {
        const item = el('li', { id: `link-${m.id}`, className: 'link-item', hidden: true }, icon(m.icon),
          el('div', {},
            el('h3', { textContent: m.title }),
            ...(m.link.warning ? [el('p', { className: 'warning', textContent: m.link.warning })] : []),
            el('a', { href: m.link.url, target: '_blank', rel: 'noopener', textContent: m.link.label }),
            ...guide(m)));
        $('links-list').append(item);
        return;
      }
      const grid = el('div', { className: 'grid' }, ...m.extraFields.map(draw));
      const section = el('section', { id: `extra-${m.id}`, className: 'block', hidden: true },
        el('h2', { textContent: m.title }));
      if (m.preview) {
        const picture = el('div', { className: 'preview-art', id: `preview-${m.id}` });
        const redraw = () => { picture.innerHTML = m.preview.draw(); };
        section.append(el('div', { className: 'with-preview' }, grid,
          el('figure', { className: 'preview' }, picture, el('figcaption', { textContent: m.preview.caption }))));
        $('extra-fields').append(section);
        [...m.extraFields.map(f => f.id), ...m.preview.watch].forEach(id => $(id).addEventListener('input', redraw));
        redraw();
      } else {
        section.append(grid);
        $('extra-fields').append(section);
      }
    });

    const all = [...SHARED, ...modules.flatMap(m => m.extraFields || [])];
    all.forEach(field => {
      const control = $(field.id);
      control.addEventListener('input', () => {
        if (field.digits) control.value = control.value.replace(/\D/g, '');
        if (control.hasAttribute('aria-invalid')) recheck(field);
        update();
      });
      // On leaving a question, point out a wrong answer but don't nag about an empty one
      control.addEventListener('blur', () => { if (value(field.id)) showProblem(field, problem(field, false)); });
    });
    $('f-supervisor').addEventListener('input', applySupervisor);
  }

  function recheck(field) {
    const q = questions(pickedForms()).find(q => q.field === field);
    showProblem(field, q ? problem(field, q.required) : '');
  }

  function applySupervisor() {
    const known = SUPERVISOR_EMAILS[value('f-supervisor')];
    const box = $('f-supervisor-email');
    if (known) box.value = known;
    else if (box.readOnly) box.value = '';
    box.readOnly = !!known;
    if (known) showProblem(SHARED.find(f => f.id === box.id), '');
    update();
  }

  // ── Keeping the page in step with the choices ──

  function update() {
    const forms = pickedForms(), links = pickedLinks();
    modules.forEach(m => {
      const on = chosen.has(m.id);
      $(`pick-${m.id}`).checked = on;
      $(`${m.link ? 'link' : 'extra'}-${m.id}`).hidden = !on;
    });

    // "Select all": ticked when the whole list is chosen, a dash when only some of it is
    [['forms', forms.length], ['links', links.length]].forEach(([list, n]) => {
      const all = inList(list).length;
      $(`pick-all-${list}`).checked = n === all;
      $(`pick-all-${list}`).indeterminate = n > 0 && n < all;
    });

    const active = new Map(questions(forms).map(q => [q.field.id, q.required]));
    SHARED.forEach(f => {
      $(`field-${f.id}`).hidden = !active.has(f.id);
      $(`opt-${f.id}`).hidden = active.get(f.id) !== false;
      if (active.get(f.id) === false && !value(f.id)) showProblem(f, '');
    });

    // A soft tint on every question that still needs an answer
    active.forEach((required, id) => $(`field-${id}`).classList.toggle('todo', required && !value(id)));

    showTally();

    const count = chosen.size;
    $('empty').hidden = count > 0;
    $('work').hidden = count === 0;
    $('links').hidden = links.length === 0;
    $('details').hidden = forms.length === 0;
    $('submit-area').hidden = forms.length === 0;
    $('work').classList.toggle('links-only', forms.length === 0);

    showSummary();

    $('jump-count').textContent = `${count} item${count > 1 ? 's' : ''} chosen`;
    $('jump-button').textContent = forms.length ? 'Fill in my details' : 'See the links';
    $('jump').hidden = count === 0 || document.body.dataset.view === 'pack' || workInView;
    $('pack-menu').classList.toggle('away', !workInView);   // never at the same time as the bar above
  }

  // "Your pack" beside the form. A form that is ready can be created on its own, before the rest.
  let summaryShown = '';

  function showSummary() {
    const items = picked().map(m => {
      if (m.link) return { m, state: 'Apply on their website' };
      const left = questions([m]).filter(q => problem(q.field, q.required)).length;
      const changed = made.has(m.id) && made.get(m.id) !== answers(m);
      if (left) return { m, state: `${left} answer${left > 1 ? 's' : ''} to go`, waiting: true, changed };
      if (changed) return { m, state: '', changed, action: 'Create form again' };
      return made.has(m.id) ? { m, state: 'Form created', ready: true, action: 'Open it again' }
        : { m, state: 'Ready', ready: true, action: 'Create form' };
    });
    const forms = items.filter(i => !i.m.link);
    $('pack-toggle').textContent = `Your pack: ${forms.length
      ? `${forms.filter(i => i.ready).length} of ${forms.length} ready`
      : `${items.length} item${items.length > 1 ? 's' : ''}`}`;

    // Redraw only on a real change, so a button never vanishes while someone is pressing it
    const now = JSON.stringify(items.map(({ m, ...rest }) => [m.id, rest]));
    if (now === summaryShown) return;
    summaryShown = now;
    const scrolled = $('summary-list').scrollTop;
    $('summary-list').replaceChildren(...items.map(({ m, state, ready, waiting, changed, action }) => {
      const go = el('button', { type: 'button', className: 'go' },
        el('span', { className: 'long', textContent: m.title }), el('span', { className: 'short', textContent: m.short || m.title }));
      go.addEventListener('click', () => goTo(m));
      const body = el('div', {}, el('strong', {}, go));
      if (state) body.append(el('span', { className: 'state', textContent: state }));
      if (changed) body.append(el('p', { className: 'changed', textContent: 'You changed your details after creating this form. The one you have is out of date.' }));
      if (action) {
        const button = el('button', { type: 'button', className: 'button small', textContent: action });
        button.setAttribute('aria-label', `${action}: ${m.title}`);
        button.addEventListener('click', () => showPack(m));
        body.append(button);
      }
      return el('li', { className: ready ? 'ready' : waiting ? 'waiting' : '' }, icon(m.icon), body);
    }));
    $('summary-list').scrollTop = scrolled;
  }

  // To the first question an item still needs, or to its own part of the page
  function goTo(m) {
    openMenu(false);
    const next = m.link ? null : questions([m]).find(q => problem(q.field, q.required));
    if (next) {
      $(next.field.id).focus({ preventScroll: true });
      $(`field-${next.field.id}`).scrollIntoView({ block: 'center' });
    } else {
      $(`${m.link ? 'link' : 'extra'}-${m.id}`).scrollIntoView({ block: 'center' });
    }
  }

  // On a phone "Your pack" is a floating button that opens the list. On a wide screen it is always open.
  function openMenu(open) {
    $('pack-menu').classList.toggle('open', open);
    $('pack-toggle').setAttribute('aria-expanded', String(open));
  }

  let workInView = false;

  // ── Submitting ──

  let tried = false;    // true from a refused submit until everything is right

  const wrongAnswers = () => questions(pickedForms()).filter(({ field, required }) => problem(field, required));

  function showTally() {
    const n = tried ? wrongAnswers().length : 0;
    const text = n ? `${n} answer${n > 1 ? 's need' : ' needs'} attention above.` : '';
    if ($('submit-error').textContent !== text) $('submit-error').textContent = text;
  }

  function submit() {
    const qs = questions(pickedForms());
    qs.forEach(({ field, required }) => showProblem(field, problem(field, required)));
    const wrong = wrongAnswers();
    tried = wrong.length > 0;
    showTally();
    if (wrong.length) {
      $(wrong[0].field.id).focus({ preventScroll: true });
      $(`field-${wrong[0].field.id}`).scrollIntoView({ block: 'center' });
      return;
    }
    showPack();
  }

  function setView(view) {
    openMenu(false);
    document.body.dataset.view = view;
    $('form-view').hidden = view === 'pack';
    $('pack-view').hidden = view !== 'pack';
    update();
  }

  // Everything chosen, or just the one form given
  function showPack(only) {
    const forms = only ? [only] : pickedForms();
    const data = collect(forms);
    $('pack-title').textContent = only ? `Your form is ready, ${data.name}` : `Your pack is ready, ${data.name}`;
    $('pack-lead').textContent = forms.some(m => m.getEmail)
      ? `Nothing has been sent yet. Work through the steps ${only ? 'below' : 'for each item below'}.`
      : 'Download it below. There is nothing to send.';
    $('back').textContent = only && pickedForms().length > 1 ? 'Back to my other forms' : 'Change my details';
    $('back-below').textContent = only && pickedForms().length > 1 ? 'Back to my other forms' : 'Back to my forms';
    $('pack-list').replaceChildren(
      ...forms.map(m => packItem(m, data)),
      ...(only ? [] : pickedLinks().map(linkItem)));
    setView('pack');
    window.scrollTo(0, 0);
    $('pack-title').focus({ preventScroll: true });
  }

  function packHead(m) {
    return el('header', {}, icon(m.icon), el('h2', { textContent: m.title }));
  }

  function linkItem(m) {
    return el('article', { className: 'pack-item' }, packHead(m),
      ...(m.link.warning ? [el('p', { className: 'warning', textContent: m.link.warning })] : []),
      el('p', { textContent: 'This one is not in your forms. Apply for it on their website.' }),
      el('a', { className: 'button quiet', href: m.link.url, target: '_blank', rel: 'noopener', textContent: m.link.label }),
      ...guide(m));
  }

  function packItem(m, data) {
    const fileName = Download.safeName(m.pdfName(data));

    const saved = el('p', { className: 'status', role: 'status' });
    const save = el('button', { type: 'button', className: `button${m.pdfIsCopy ? ' quiet' : ''}`, textContent: `Download ${m.pdfIsCopy ? 'a ' : 'the '}${m.pdfLabel}` });
    save.addEventListener('click', async () => {
      saved.className = 'status';
      saved.textContent = '';
      try {
        const file = m.getFile ? m.getFile(data) : PDFEngine.toBlob(m.generatePDF(data));
        await Download.save(file, fileName);
        made.set(m.id, answers(m));
        saved.textContent = `Downloaded: ${fileName}`;
      } catch (error) {
        console.error(error);
        saved.className = 'status failed';
        saved.textContent = window.jspdf || m.getFile
          ? 'The file was not saved. Press the button to try again.'
          : 'The form could not be made because part of this page did not load. Check your internet connection, then reload the page. You will need to fill it in again.';
      }
    });

    // Nothing to send: just the file
    if (!m.getEmail) {
      return el('article', { className: 'pack-item', id: `pack-${m.id}` }, packHead(m), save, saved,
        ...(m.pdfHint ? [el('p', { className: 'aside', textContent: m.pdfHint })] : []));
    }

    const mail = m.getEmail(data);
    const toName = mail.toName || data.supervisor;
    const copy = mailCopy(mail);
    const open = el('a', { className: 'button', href: EmailEngine.toMailto(mail), textContent: `Open the email to ${toName}` });
    open.addEventListener('click', () => { copy.open = true; made.set(m.id, answers(m)); });

    const steps = m.pdfIsCopy
      ? [
        el('li', {}, open),
        el('li', {}, el('p', { textContent: 'Check it and press Send. There is nothing to attach.' })),
      ]
      : [
        el('li', {}, save, saved, ...(m.pdfHint ? [el('p', { className: 'aside', textContent: m.pdfHint })] : [])),
        el('li', {}, open),
        el('li', { className: 'attach' },
          el('p', {}, el('strong', { textContent: 'Attach the file yourself, then press Send. ' }),
            'Look in your downloads for ', el('span', { className: 'file', textContent: fileName }))),
      ];

    const extras = el('div', { className: 'extras' });
    if (m.pdfIsCopy) extras.append(save, saved);
    if (m.video) extras.append(el('a', { href: m.video.url, target: '_blank', rel: 'noopener', textContent: m.video.label }));

    return el('article', { className: 'pack-item', id: `pack-${m.id}` }, packHead(m), el('ol', {}, ...steps), copy,
      ...(extras.childNodes.length ? [extras] : []));
  }

  // The same email as plain text, for computers where the button opens nothing
  function mailCopy(mail) {
    const rows = [['To', mail.to.join(', ')], ['Cc', mail.cc.join(', ')], ['Subject', mail.subject], ['Message', mail.body]];
    return el('details', { className: 'mail' },
      el('summary', { textContent: 'Email didn’t open? Copy it from here' }),
      el('dl', {}, ...rows.filter(([, text]) => text).map(([name, text]) => {
        const words = el('span', { className: 'mail-text', textContent: text });
        const button = el('button', { type: 'button', className: 'copy', textContent: 'Copy' });
        button.setAttribute('aria-label', `Copy: ${name}`);
        button.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(text);
            button.textContent = 'Copied';
          } catch {
            getSelection().selectAllChildren(words);   // left selected, ready for Ctrl+C
            button.textContent = 'Selected';
          }
          setTimeout(() => { button.textContent = 'Copy'; }, 2500);
        });
        return el('div', {}, el('dt', { textContent: name }), el('dd', {}, words, button));
      })));
  }

  // ── Starting again ──

  function clearAll() {
    chosen.clear();
    made.clear();
    [...SHARED, ...modules.flatMap(m => m.extraFields || [])].forEach(f => {
      $(f.id).value = f.value || '';
      showProblem(f, '');
    });
    tried = false;
    applySupervisor();
    $('pack-list').replaceChildren();
    document.querySelectorAll('.preview-art').forEach(p => {
      p.innerHTML = modules.find(m => `preview-${m.id}` === p.id).preview.draw();
    });
    setView('form');
    window.scrollTo(0, 0);
  }

  const inBox = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  };

  function start() {
    buildBoard();
    buildForm();
    $('details-form').addEventListener('submit', (e) => { e.preventDefault(); submit(); });
    $('jump-button').addEventListener('click', () => {
      $('work').scrollIntoView();
      $('work').focus({ preventScroll: true });
    });
    $('pack-toggle').addEventListener('click', () => openMenu(!$('pack-menu').classList.contains('open')));
    document.addEventListener('click', (e) => { if (!e.target.closest('#pack-menu')) openMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !$('pack-menu').classList.contains('open')) return;
      openMenu(false);
      $('pack-toggle').focus();
    });
    ['back', 'back-below'].forEach(id => $(id).addEventListener('click', () => { setView('form'); $('work').scrollIntoView(); }));
    document.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => $('clear-dialog').showModal()));
    ['license', 'privacy', 'abbreviations'].forEach(name => {
      const box = $(`${name}-dialog`);
      $(`${name}-open`).addEventListener('click', () => box.showModal());
      // A press outside the box closes it too
      box.addEventListener('click', (e) => { if (e.target === box && !inBox(e)) box.close(); });
    });
    $('clear-dialog').addEventListener('close', () => {
      if ($('clear-dialog').returnValue === 'clear') clearAll();
      $('clear-dialog').returnValue = '';
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { workInView = entry.isIntersecting; update(); },
        { rootMargin: '0px 0px -35% 0px' }).observe($('work'));
    }
    setView('form');
  }

  return { register: (m) => modules.push(m), start };
})();
