'use strict';

const el = id => document.getElementById(id);
const phases = document.querySelectorAll('input[name="phase"]');
const fields = ['grid', 'sizes', 'size'];
let previous = null;
let current = null;
let timer = null;

function renderRuns(before, after, message) {
  for (const field of fields) {
    el('prev-' + field).textContent = before?.[field] ?? '—';
    el(field).textContent = after?.[field] ?? '—';
    el(field).classList.toggle('changed', Boolean(before && after?.[field] && before[field] !== after[field]));
  }
  el('status').textContent = message;
}

function finish(message) {
  clearTimeout(timer);
  timer = null;
  el('run').textContent = current ? 'Run again' : 'Run autofill';
  renderRuns(previous, current, message);
}

phases.forEach(input => input.addEventListener('change', () => {
  finish('Phase changed. Run autofill to apply it.');
}));

el('reset').addEventListener('click', () => {
  phases[0].checked = true;
  previous = current = null;
  finish('Choose a phase and run autofill.');
});

el('run').addEventListener('click', () => {
  if (timer !== null) {
    finish('Run stopped. Completed runs are unchanged.');
    return;
  }

  const phase = document.querySelector('input[name="phase"]:checked').value;
  const options = phase === '1' ? [2, 3, 4] : [5, 8, 10];
  const draft = { grid: phase + ' Phase' };
  const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 760;
  el('run').textContent = 'Stop';
  renderRuns(current, draft, 'Waiting for the updated sizes…');
  timer = setTimeout(() => {
    draft.sizes = options.join(', ');
    renderRuns(current, draft, 'Selecting the last available size…');
    timer = setTimeout(() => {
      // The proposal workflow picks the last item in the returned list.
      draft.size = options.at(-1) + ' kW';
      previous = current;
      current = draft;
      finish(draft.grid + ' selected ' + draft.size + '. ' +
        (previous && previous.grid !== current.grid ? 'Compare the two runs.' : 'Try the other phase.'));
    }, delay);
  }, delay);
});

const gallery = {
  phase: ['assets/phase.png', 'My value set to 3 Phase in the field editor.'],
  panel: ['assets/panel.png', 'The Tools menu beside the proposal form.'],
  share: ['assets/share.png', 'Download and import options in the Share tab.']
};
const choices = document.querySelectorAll('[data-shot]');
const selectedView = document.querySelector('[data-view="gallery"]');
choices.forEach(button => button.addEventListener('click', () => {
  choices.forEach(item => {
    item.setAttribute('aria-pressed', String(item === button));
    el(item.dataset.shot).hidden = item !== button;
  });
  const name = button.dataset.shot;
  selectedView.className = 'capture ' + name;
  [el('shot').src, el('shot').alt] = gallery[name];
}));

const viewer = el('viewer');
const pan = el('pan');
let returnFocus;
function zoom(enabled) {
  pan.classList.toggle('zoomed', enabled);
  el('zoom').textContent = enabled ? 'Fit image' : 'Zoom in';
  pan.scrollTo(0, 0);
}

document.querySelectorAll('[data-view], [data-open]').forEach(button => {
  button.addEventListener('click', () => {
    returnFocus = button;
    const name = button.dataset.view || button.dataset.open;
    const source = document.querySelector('[data-view="' + name + '"] img');
    el('preview').src = source.src;
    el('preview').alt = source.alt;
    zoom(false);
    viewer.showModal();
  });
});
el('zoom').addEventListener('click', () => zoom(!pan.classList.contains('zoomed')));
el('close').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => returnFocus?.focus({ preventScroll: true }));
