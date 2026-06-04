/* ============================================================
   Tweaks — vanilla panel wired to the host edit-mode protocol.
   Edit these defaults; the host rewrites this block on disk.
   ============================================================ */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#ffffff",
  "heroDim": 0.46,
  "displayFont": "serif"
}/*EDITMODE-END*/;

(function () {
  'use strict';

  const ACCENTS = [
    { v: '#ffffff',                label: 'White' },
    { v: 'oklch(0.72 0.14 250)',   label: 'Azure' },
    { v: 'oklch(0.76 0.13 150)',   label: 'Jade' },
    { v: 'oklch(0.80 0.13 78)',    label: 'Amber' }
  ];

  const root = document.documentElement;

  function apply(t) {
    root.style.setProperty('--accent', t.accent);
    // light accents read better with dark ink on the primary button
    root.style.setProperty('--accent-ink', t.accent === '#ffffff' ? '#000000' : '#0a0a0a');
    root.style.setProperty('--hero-dim', String(t.heroDim));
    document.body.classList.toggle('display-sans', t.displayFont === 'sans');
  }

  // live state
  const state = Object.assign({}, TWEAK_DEFAULTS);
  apply(state);

  /* ---------- build panel ---------- */
  const panel = document.createElement('div');
  panel.className = 'twk';
  panel.style.display = 'none';
  panel.innerHTML = `
    <div class="twk-hd">
      <b>Tweaks</b>
      <button class="twk-x" aria-label="Close">✕</button>
    </div>
    <div class="twk-body">
      <div class="twk-sect">Accent</div>
      <div class="twk-swatches" id="twkAccent"></div>

      <div class="twk-sect">Hero darkness</div>
      <div class="twk-row-h">
        <input type="range" id="twkDim" class="twk-slider" min="0" max="0.85" step="0.01">
        <span class="twk-val" id="twkDimV"></span>
      </div>

      <div class="twk-sect">Display typeface</div>
      <div class="twk-seg" id="twkFont">
        <button data-v="serif">Serif</button>
        <button data-v="sans">Sans</button>
      </div>
    </div>`;
  document.body.appendChild(panel);

  // accent swatches
  const accWrap = panel.querySelector('#twkAccent');
  ACCENTS.forEach(function (a) {
    const b = document.createElement('button');
    b.className = 'twk-swatch';
    b.style.background = a.v;
    b.title = a.label;
    b.dataset.v = a.v;
    b.addEventListener('click', function () { set('accent', a.v); });
    accWrap.appendChild(b);
  });

  // dim slider
  const dim = panel.querySelector('#twkDim');
  const dimV = panel.querySelector('#twkDimV');
  dim.addEventListener('input', function () { set('heroDim', parseFloat(dim.value)); });

  // font segmented
  panel.querySelectorAll('#twkFont button').forEach(function (btn) {
    btn.addEventListener('click', function () { set('displayFont', btn.dataset.v); });
  });

  function syncUI() {
    accWrap.querySelectorAll('.twk-swatch').forEach(function (s) {
      s.classList.toggle('on', s.dataset.v === state.accent);
    });
    dim.value = state.heroDim;
    dimV.textContent = Math.round(state.heroDim * 100) + '%';
    panel.querySelectorAll('#twkFont button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.v === state.displayFont);
    });
  }
  syncUI();

  function set(key, val) {
    state[key] = val;
    apply(state);
    syncUI();
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [key]: val } }, '*');
  }

  /* ---------- host protocol ---------- */
  panel.querySelector('.twk-x').addEventListener('click', function () {
    panel.style.display = 'none';
    window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*');
  });

  window.addEventListener('message', function (e) {
    const ty = e && e.data && e.data.type;
    if (ty === '__activate_edit_mode') { panel.style.display = 'flex'; }
    else if (ty === '__deactivate_edit_mode') { panel.style.display = 'none'; }
  });
  window.parent.postMessage({ type: '__edit_mode_available' }, '*');
})();
