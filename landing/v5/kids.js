import { check, view } from './real-check.js';
import { kidsWord } from '/labels.js';
const SUMS = ['2 + 2 = 4', '3 + 3 = 7', '5 + 5 = 10', '10 - 3 = 6', '4 x 2 = 8', 'Nine plus one is ten', '6 + 2 = 9', '7 + 7 = 14'];
const makes = r => (r.why.match(/it comes to (.+?), not /) || [])[1];
const yes = r => { const v = view(r); return v.label === 'PROVEN' && v.holds !== 'false' && v.holds !== 'the math'; };
const math = r => { const v = view(r); return v.label === 'PROVEN' && v.holds === 'the math'; };
const key = document.getElementById('k-key');
let asked = false;
const showKey = (el, k) => {
  if (!key || (el.id !== 'k-mine' && asked)) return;
  if (el.id === 'k-mine') asked = true;
  for (const b of key.querySelectorAll('[data-key]')) b.hidden = b.dataset.key !== k;
};
const left = f => String(f || '').split(/\s*(?:~?=|<=|>=|!=|<|>|≤|≥|≠)\s*/)[0].replace(/\s*\*\s*/g, ' × ').trim();
const sum = f => String(f || '').replace(/\s*\*\s*/g, ' × ').replace(/\s*\/\s*/g, ' ÷ ').trim();
const part = r => r.kind === 'part', bang = r => /could be a factorial/.test(r.why || '');
const shared = s => { const m = String(s || '').match(/(\d+)\s*[÷/]\s*(\d+)\s*=\s*(\d+)/); return m && +m[2] ? [+m[1], +m[2]] : null; };
const NUM = /\d|\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|hundred|thousand|half)\b/i;
const THINGS = new Map();
for (const w of ('apple pear orange banana grape cherry:cherries strawberry:strawberries lemon plum peach:peaches melon carrot '
  + 'potato:potatoes tomato:tomatoes cookie cake cupcake candy:candies sweet donut muffin pie egg nut bean ball balloon block toy '
  + 'car truck bus:buses train boat plane book pencil crayon pen sticker marble coin shell rock flower tree box:boxes bag cup hat '
  + 'sock shoe button bead dog cat bird fish:fish duck frog cow pig sheep:sheep horse hen chicken bug ant bee bear lion rabbit '
  + 'bunny:bunnies puppy:puppies kitten monkey owl fox:foxes snake spider worm turtle friend kid child:children boy girl cent dollar').split(' ')) {
  const [one, many = one + 's'] = w.split(':'); THINGS.set(one, one); THINGS.set(many, one);
}
const COUNTED = /^\s*\d+\s*[a-z]+(?:\s*[-+]\s*\d+\s*[a-z]+)+\s*=\s*\d+\s*[a-z]+\s*$/i;
const counted = s => {
  if (!COUNTED.test(s)) return '';
  const t = [...s.matchAll(/(\d+)\s*([a-z]+)|([-+=])/gi)], w = t.filter(m => m[1]).map(m => THINGS.get(m[2].toLowerCase()));
  return w[0] && w.every(x => x === w[0]) ? t.map(m => m[1] || m[3]).join(' ') : '';
};
const unread = rs => rs.every(r => r.label === 'NOT CHECKED' && !part(r));
const plainSum = (r, plain) => r.kind === 'engine' && String(r.form || '').replace(/\s+/g, '') === plain.replace(/\s+/g, '')
  && (r.label === 'PROVEN' ? yes(r) : r.label === 'FALSIFIED' && !!makes(r));
const say = (el, rs, text = '') => {
  const mine = el.id === 'k-mine' ? ' k-mine' : '', all = rs.length > 1, bad = rs.find(r => r.label === 'FALSIFIED');
  if (bad) {
    el.className = 'k-answer proven' + mine;
    el.textContent = '✗ ' + (!all ? (makes(bad) ? `No, not true! It makes ${makes(bad)}.` : 'No, not true!')
      : makes(bad) && left(bad.form) ? `Not all true! ${left(bad.form)} makes ${makes(bad)}.` : 'Not all true!');
    showKey(el, 'no');
    return;
  }
  if (rs.every(r => yes(r) || part(r))) {
    const only = rs.some(part) ? ' The robot only checks the math.' : '';
    el.className = 'k-answer proven' + mine;
    el.textContent = '✓ ' + (all ? 'Yes, all true!' : only ? `Yes, ${sum(rs[0].form)} is true!` : 'Yes, true!') + only;
    if (!only) showKey(el, 'yes'); else showKey(el, 'math');
    return;
  }
  if (rs.every(r => yes(r) || part(r) || math(r))) {
    el.className = 'k-answer proven' + mine;
    el.textContent = `${kidsWord(view(rs.find(math)))}! The robot checked the math in it, not the words.`;
    showKey(el, 'math');
    return;
  }
  if (rs.every(r => yes(r) || part(r) || math(r) || view(r).label === 'REASONED')) {
    el.className = 'k-answer reasoned' + mine;
    el.textContent = 'The numbers are checked! The rest is not checked yet.';
    showKey(el, 'reasoned');
    return;
  }
  el.className = 'k-answer guess' + mine;
  showKey(el, 'guess');
  const all3 = rs.map(r => r.form || '').join(' ') + ' ' + text, div = !all && /drops the remainder/.test(rs[0].why || '') ? shared(all3) : null;
  const why0 = rs[0].why || '', zero = !all && (/division by zero/.test(why0) || /\d\s*[÷/]\s*0+(?![\d.]|,\d)/.test(text)), close = !all && /is that rounded to (?:its last digit|the whole number)/.test(why0);
  el.textContent = rs.some(bang) ? `The robot isn't sure what the ! means. Try your ${all ? 'sums' : 'sum'} without it.`
    : zero ? `You can't share into 0 groups, so dividing by 0 has no answer.`
    : close ? `Close, but not exact! Say "about" for a rounded answer, like 1 ÷ 3 is about 0.333.`
    : div ? `Not exactly! ${div[0]} ÷ ${div[1]} makes ${Math.floor(div[0] / div[1])} with ${div[0] % div[1]} left over.`
    : /\d\s*[-+x×*÷/]\s*\d+\s*=?\s*[?.!]?\s*$/.test(text) ? `Write the answer too, like 5 + 5 = 10.`
    : !NUM.test(text) && text ? 'The robot only checks sums and numbers. Try one, like 7 + 5 = 12.'
    : `The robot can't check ${all ? 'all of that' : 'that one'} yet.`;
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const q = document.getElementById('k-q'), mine = document.getElementById('k-mine');
const seen = () => mine.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

const robot = document.querySelector('[data-machine="kids"]');
const claim = robot.querySelector('[data-k="claim"]'), answer = robot.querySelector('[data-k="answer"]');
const unloaded = (el, then) => { el.className = 'k-answer plain' + (el.id === 'k-mine' ? ' k-mine' : ''); el.textContent = `The robot did not load. ${then}`; };
(async () => {
  for (const s of SUMS) {
    while (document.hidden || document.activeElement === q) await wait(400);
    claim.textContent = s; answer.className = 'k-answer wait'; answer.textContent = 'Checking…';
    await wait(1400);
    let rs;
    try { rs = await check(s); } catch { unloaded(answer, 'Reload the page to try again.'); return; }
    say(answer, rs);
    await wait(2600);
  }
})();

document.getElementById('k-ask').addEventListener('submit', async e => {
  e.preventDefault();
  if (!q.value.trim()) { mine.className = 'k-answer wait k-mine'; mine.textContent = 'Type a sum first, like 7 + 5 = 12.'; q.focus(); seen(); return; }
  if ([...q.value].length > 300) { mine.className = 'k-answer plain k-mine'; mine.textContent = 'That is too long for the robot. Try a short sum.'; seen(); return; }
  mine.className = 'k-answer wait k-mine'; mine.textContent = 'Checking…'; seen();
  const asked = q.value, plain = counted(asked);
  let rs;
  try { rs = await check(asked); } catch { if (asked === q.value) { unloaded(mine, 'Press CHECK to try again.'); seen(); } return; }
  if (plain && unread(rs)) {
    const again = await check(plain).catch(() => []);
    if (again.length === 1 && plainSum(again[0], plain)) rs = again;
  }
  if (asked !== q.value) return;
  say(mine, rs.length ? rs : [{ label: 'NOT CHECKED', why: '' }], asked);
  seen();
});
