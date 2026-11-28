const MODE = document.body.dataset.mode || 'everyone';
const REAL = !!document.body.dataset.site && MODE !== 'kids';
import { FOUR, KIDS, factChip, factShown, checkedKind } from '/labels.js';
const KID = Object.fromEntries(Object.entries(KIDS).map(([k, w]) => [FOUR[k].cls, w]));
const WORD = Object.fromEntries(Object.values(FOUR).map(v => [v.cls, v.word]));

const CLAIMS = {
  kids: [
    ['2 + 2 = 4', 'proven'], ['This puppy weighs 9 pounds', 'measured'], ['It will rain tomorrow', 'reasoned'],
    ['Cats dream about fish', 'guess'], ['A square has 4 sides', 'proven'], ['The tree is 20 feet tall', 'measured'],
  ],
  everyone: [
    ['There are infinitely many prime numbers.', 'proven'], ['Water boils at 100 °C at sea level.', 'measured'],
    ['Sleeping more helps most students remember what they studied.', 'reasoned'], ['This stock will double next year.', 'guess'],
    ['The square root of 2 is not a fraction.', 'proven'], ['The Eiffel Tower is about 330 meters tall.', 'measured'],
  ],
  technical: [
    ['∀ n ∈ ℕ, ∃ p prime, p > n', 'proven', 'Math', 'Nat.exists_infinite_primes', 'kernel check, Lean 4'],
    ['R(3,3) = 6', 'proven', 'Combinatorics', 'SimpleGraph.ramsey_three_three', 'kernel check, Lean 4 + exhaustive search'],
    ['g₀ = 9.80665 m·s⁻² (standard gravity)', 'measured', 'Physics', 'CGPM 1901 definition', 'source match, unit check'],
    ['Human genome length ≈ 3.05 × 10⁹ bp', 'measured', 'Biology', 'T2T-CHM13 assembly', 'source match, figure recomputed'],
    ['Spaced practice beats massed practice for retention', 'reasoned', 'Psychology', 'Cepeda et al. 2006, meta-analysis', 'argument chain, 3 links'],
    ['R(5,5) = 43', 'guess', 'Combinatorics', 'open: 43 ≤ R(5,5) ≤ 46', 'no proof exists; bounds only'],
  ],
}[MODE] || [];

const STEPS = REAL ? {
  everyone: ['A stored fact from the Atlas', 'The exact statement', 'The proof checker', 'The receipt'],
  technical: ['stored claim', 'statement', 'kernel result', 'receipt'],
}[MODE] : {
  kids: ['Reading it', 'Checking it', 'All done!'],
  everyone: ['Read the claim', 'Split it into parts', 'Run the checks', 'Write the receipt'],
  technical: ['parse', 'formalize', 'check', 'stamp'],
}[MODE];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const clock = () => new Date().toLocaleTimeString('en-US', { hour12: false });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function awake() { while (document.hidden) await wait(500); }
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chip = (label, kids) => `<span class="chip ${label}">${kids ? KID[label] : WORD[label]}</span>`;

const receipts = $$('[data-machine="receipt"]');
const feeds = $$('[data-machine="feed"]');
const logs = $$('[data-machine="log"]');
const kids = $$('[data-machine="kids"]');
const pipes = $$('[data-machine="pipe"]');
const counts = $$('[data-count]');
const fields = $$('[data-field-count]');

receipts.forEach(r => {
  r.innerHTML = `<div class="panel-head">${REAL ? '<span>Atlas replay</span><span class="replay-r"><span data-r="no"></span><button type="button" class="replay-btn" data-r="pause" hidden></button></span>' : '<span class="live">Checking now</span><span data-r="no">HHH-</span>'}</div>
    <div class="claim" data-r="claim"></div>
    <ol class="steps">${STEPS.map(s => `<li><span class="ok"></span><span>${s}</span><span class="t"></span></li>`).join('')}</ol>
    <div class="meter"><i></i></div>
    <div class="receipt-foot"><span data-r="label"><span class="chip wait">Checking</span></span><span class="no" data-r="hash"></span></div>`;
});
function logLine(html) {
  for (const l of logs) { const s = document.createElement('span'); s.innerHTML = html; l.append(s); while (l.children.length > 40) l.firstElementChild.remove(); }
}

let total = Number(counts[0]?.dataset.count || 0);
async function check([text, label, field, ref, method]) {
  const no = 'HHH-' + hex(3).toUpperCase(), hash = hex(8);
  for (const r of receipts) {
    $('[data-r="no"]', r).textContent = no; $('[data-r="claim"]', r).textContent = text;
    $('[data-r="label"]', r).innerHTML = '<span class="chip wait">Checking</span>'; $('[data-r="hash"]', r).textContent = '';
    $$('.steps li', r).forEach(li => { li.className = ''; $('.t', li).textContent = ''; }); $('.meter i', r).style.width = '0';
  }
  for (const k of kids) { $('[data-k="claim"]', k).textContent = text; const a = $('[data-k="answer"]', k); a.className = 'k-answer wait'; a.textContent = 'Checking…'; }
  if (field) logLine(`<span class="w">[${clock()}]</span> <span class="k">recv</span> ${no} field=${field} “${esc(text)}”`);
  for (let i = 0; i < STEPS.length; i++) {
    await awake();
    for (const p of pipes) $$('.stage', p).forEach((s, j) => s.classList.toggle('on', j === i));
    for (const r of receipts) { const li = $$('.steps li', r)[i]; li.className = 'run'; }
    const ms = 650 + Math.round(Math.random() * 500);
    if (field) {
      const say = [
        `parse → ${2 + (text.length % 4)} atoms, 0 ambiguities`,
        `formalize → ref ${esc(ref)}`,
        `check → ${esc(method)}`,
        `stamp → sha256:${hash}…`,
      ][i];
      logLine(`<span class="w">[${clock()}]</span> ${say}`);
    }
    await wait(ms);
    for (const r of receipts) { const li = $$('.steps li', r)[i]; li.className = 'done'; $('.t', li).textContent = (ms / 1000).toFixed(2) + 's'; $('.meter i', r).style.width = `${(i + 1) / STEPS.length * 100}%`; }
  }
  for (const p of pipes) $$('.stage', p).forEach(s => s.classList.remove('on'));
  for (const r of receipts) { $('[data-r="label"]', r).innerHTML = chip(label); $('[data-r="hash"]', r).textContent = 'sha256 ' + hash.slice(0, 12); }
  for (const k of kids) { const a = $('[data-k="answer"]', k); a.className = 'k-answer ' + label; a.textContent = KID[label]; }
  if (field) logLine(`<span class="w">[${clock()}]</span> <span class="${label === 'guess' ? 'r' : 'g'}">label ${WORD[label].toUpperCase()}</span> ${no}`);
  for (const f of feeds) {
    const li = document.createElement('li'); li.className = 'new';
    li.innerHTML = `<span class="t">${clock()}</span><span class="c">${esc(text)}</span>${chip(label, MODE === 'kids')}`;
    f.prepend(li); while (f.children.length > Number(f.dataset.max || 6)) f.lastElementChild.remove();
  }
  total++; counts.forEach(c => { c.textContent = total.toLocaleString('en-US'); });
  if (field) fields.forEach(f => { if (f.dataset.fieldCount === field) f.textContent = (Number(f.textContent.replace(/,/g, '')) + 1).toLocaleString('en-US'); });
}

const realChip = f => factChip(f);
const still = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false, seen = true, busy = false;
const holding = () => document.hidden || paused || !seen;
const buttons = receipts.map(r => $('[data-r="pause"]', r)).filter(Boolean);
function paint() {
  for (const b of buttons) {
    const [word, name] = still.matches ? ['Next', 'Next fact in the replay'] : paused ? ['Play', 'Play the replay'] : ['Pause', 'Pause the replay'];
    b.textContent = word; b.setAttribute('aria-label', name);
  }
}
const isWhole = f => { const s = factShown(f); return s.label === 'PROVEN' && s.holds !== 'the math'; };
const isExact = f => { const s = factShown(f); return s.label === 'PROVEN' && s.holds === 'the math'; };
const third = f => MODE === 'technical' ? STEPS[2] : isWhole(f) ? 'Proof checker accepted it' : isExact(f) ? 'Its exact statement passed' : 'Its math passed the checker';
const stepsOf = f => STEPS.map((s, i) => i === 2 ? third(f) : s);
async function replay(f) {
  busy = true;
  for (const r of receipts) {
    $('[data-r="no"]', r).textContent = f.id; $('[data-r="claim"]', r).textContent = f.claim;
    $('[data-r="label"]', r).innerHTML = '<span class="chip wait">Replaying</span>'; $('[data-r="hash"]', r).textContent = 'not a live check';
    $$('.steps li', r).forEach((li, j) => { li.className = ''; $('.t', li).textContent = ''; if (j === 2) li.children[1].textContent = third(f); }); $('.meter i', r).style.width = '0';
  }
  const thm = `<span class="k">${esc(f.theorem || '')}</span>`;
  const kernel = isWhole(f) ? `${esc(f.checked_by)} accepted ${thm}, as stored`
    : isExact(f) ? `${esc(f.checked_by)} checked only the exact ${checkedKind(f)} (the math), ${thm}, as stored; its words were not checked`
    : `${esc(f.checked_by)} checked only the arithmetic, ${thm}, as stored`;
  const say = [`${esc(f.id)} “${esc(f.claim)}”`, `${checkedKind(f)}: ${esc(f.checked_as || '')}`, `kernel: ${kernel}`, `receipt: /atlas/#${esc(f.id)}`];
  const names = stepsOf(f);
  let said = 0;
  for (let i = 0; i < STEPS.length && !still.matches; i++) {
    while (holding() && !still.matches) await wait(250);
    if (still.matches) break;
    for (const p of pipes) $$('.stage', p).forEach((s, j) => s.classList.toggle('on', j === i));
    for (const r of receipts) $$('.steps li', r)[i].className = 'run';
    if (logs.length) logLine(`<span class="w">[${names[i]}]</span> ${say[i]}`); said = i + 1;
    await wait(i === 0 ? 1100 : 800);
    for (const r of receipts) { $$('.steps li', r)[i].className = 'done'; $('.meter i', r).style.width = `${(i + 1) / STEPS.length * 100}%`; }
  }
  if (logs.length) for (let i = said; i < STEPS.length; i++) logLine(`<span class="w">[${names[i]}]</span> ${say[i]}`);
  for (const p of pipes) $$('.stage', p).forEach(s => s.classList.remove('on'));
  for (const r of receipts) {
    $$('.steps li', r).forEach(li => { li.className = 'done'; }); $('.meter i', r).style.width = '100%';
    $('[data-r="label"]', r).innerHTML = realChip(f); $('[data-r="hash"]', r).textContent = f.theorem || '';
  }
  { const s = factShown(f); if (logs.length) logLine(`<span class="g">label ${s.label}${s.holds ? `, ${esc(s.holds)}` : ''}</span> ${esc(f.id)}`); }
  for (const fd of feeds) {
    const li = document.createElement('li'); li.className = 'new';
    li.innerHTML = `<span class="t">${esc(f.added || '')}</span><span class="c">${esc(f.claim)}</span>${realChip(f)}`;
    fd.prepend(li); while (fd.children.length > Number(fd.dataset.max || 6)) fd.lastElementChild.remove();
  }
  busy = false;
}
if (REAL) {
  (async () => {
    let all = [], facts = [];
    try { all = (await (globalThis.hhhJSON ? globalThis.hhhJSON('/facts.json') : fetch('/facts.json').then(r => r.json()))).facts || []; facts = all.filter(f => f.claim && f.claim.length <= 95 && (f.label === 'PROVEN' || f.label === 'ARITHMETIC-CHECKED')); } catch { /* shown below */ }
    if (!facts.length) { for (const r of receipts) $('[data-r="claim"]', r).textContent = 'The facts did not load. The Atlas has every one.'; return; }
    for (let i = facts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [facts[i], facts[j]] = [facts[j], facts[i]]; }
    for (const fd of feeds) for (const f of facts.slice(-Number(fd.dataset.max || 6))) {
      const li = document.createElement('li'); li.innerHTML = `<span class="t">${esc(f.added || '')}</span><span class="c">${esc(f.claim)}</span>${realChip(f)}`; fd.append(li);
    }
    const whole = facts.filter(isWhole).length;
    const exact = facts.filter(isExact).length;
    const parts = [whole ? `${whole} accepted whole by the Lean proof checker` : '', exact ? `${exact} with only their exact statement checked by the Lean proof checker, the math` : '',
      facts.length - whole - exact ? `${facts.length - whole - exact} with only their arithmetic checked` : ''].filter(Boolean);
    if (logs.length) logLine(`<span class="w">[replay]</span> stored results from /facts.json, not a live check: ${facts.length} of its ${all.length} facts (the short ones), ${parts.join(', ')}`);
    const put = { n: facts.length, all: all.length, whole, math: facts.length - whole };
    document.querySelectorAll('[data-replay]').forEach(b => { b.textContent = (put[b.dataset.replay] ?? '').toLocaleString('en-US'); });
    document.querySelectorAll('[data-replay-counts]').forEach(s => { s.hidden = false; });
    let n = 0; const next = () => facts[n++ % facts.length];
    for (const b of buttons) {
      b.hidden = false;
      b.addEventListener('click', () => { if (still.matches) { if (!busy) replay(next()); } else { paused = !paused; paint(); } });
    }
    still.addEventListener?.('change', () => { paused = false; paint(); });
    const watched = [...receipts, ...pipes, ...logs];
    if (globalThis.IntersectionObserver && watched.length) {
      const vis = new Map(watched.map(w => [w, true]));
      const io = new IntersectionObserver(es => { for (const e of es) vis.set(e.target, e.isIntersecting); seen = [...vis.values()].some(Boolean); });
      watched.forEach(w => io.observe(w));
    }
    paint();
    await replay(next());
    for (;;) { await wait(2600); while (busy || holding() || still.matches) await wait(250); await replay(next()); }
  })();
}

if (!REAL) for (const f of feeds) {
  const n = Number(f.dataset.max || 6);
  for (let i = 0; i < Math.min(n, CLAIMS.length); i++) {
    const [text, label] = CLAIMS[(CLAIMS.length - 1 - i) % CLAIMS.length];
    const li = document.createElement('li'); const d = new Date(Date.now() - (i + 1) * 47000);
    li.innerHTML = `<span class="t">${d.toLocaleTimeString('en-US', { hour12: false })}</span><span class="c">${esc(text)}</span>${chip(label, MODE === 'kids')}`;
    f.append(li);
  }
}
if (logs.length && !REAL) logLine('<span class="w">[boot]</span> checker mockup, pretend data, nothing is connected');

const toast = document.getElementById('toast');
document.addEventListener('click', e => {
  const d = e.target.closest('[data-demo]'); if (!d || document.body.dataset.site) return;
  e.preventDefault(); if (!toast) return;
  toast.textContent = d.dataset.demo; toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('on'), 3200);
});
document.addEventListener('submit', e => { if (e.target.matches('form[data-demo]')) { e.preventDefault(); e.target.querySelector('[data-demo]')?.click(); } });

(async () => { let i = 0; if (!CLAIMS.length || document.body.dataset.site) return; for (;;) { await check(CLAIMS[i++ % CLAIMS.length]); await wait(2200); } })();
