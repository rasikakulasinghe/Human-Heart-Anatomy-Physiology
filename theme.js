// Display settings: colour profile, and light or dark mode. The colours themselves are in style.css.
// Loaded in the head so that the saved choice applies before the page is drawn.
{
const KEY = 'heart-display', PROFILES = ['teal', 'graphite', 'plum'], MODES = ['light', 'dark'];
const root = document.documentElement, prefersDark = matchMedia('(prefers-color-scheme: dark)');
let choice = { profile: PROFILES[0], mode: 'auto' };

function read() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked or damaged: use the defaults */ }
  choice = { profile: PROFILES.includes(s?.profile) ? s.profile : PROFILES[0], mode: MODES.includes(s?.mode) ? s.mode : 'auto' };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch { /* the choice still applies until the page closes */ } }

function apply() {
  root.dataset.profile = choice.profile;
  if (choice.mode === 'auto') delete root.dataset.theme; else root.dataset.theme = choice.mode;
  dress();
}
// parts that CSS cannot reach: the logo, the browser's own bar and the state of the controls
function dress() {
  const dark = (root.dataset.theme || (prefersDark.matches ? 'dark' : 'light')) === 'dark', logo = document.getElementById('logo');
  if (!logo) return;
  logo.src = `logo/mark-${dark || choice.profile === 'graphite' ? 'dark' : 'light'}.svg`;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.querySelector('aside')).backgroundColor;
  for (const [name, value] of Object.entries(choice)) document.querySelector(`#display input[name=${name}][value=${value}]`).checked = true;
}

read(); apply();
prefersDark.addEventListener('change', dress);
addEventListener('storage', e => { if (e.key === KEY || e.key === null) { read(); apply(); } });
document.addEventListener('DOMContentLoaded', () => {
  const panel = document.getElementById('display'), button = document.getElementById('displaybtn');
  const open = on => { panel.hidden = !on; button.setAttribute('aria-expanded', on); };
  button.onclick = () => open(panel.hidden);
  panel.onchange = e => { choice[e.target.name] = e.target.value; save(); apply(); };
  panel.onkeydown = e => { if (e.key === 'Escape') { open(false); button.focus(); } };
  dress();
});
}
