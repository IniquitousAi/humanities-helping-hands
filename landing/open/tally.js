export function tally(tags) {
  const n = t => tags.filter(x => x === t).length, all = tags.length, proven = n('PROVEN'), m = n('MEASURED');
  return `${proven} of ${all} pieces proven by a machine (${Math.round(100 * proven / all)}%). `
    + `${n('BLOCKED')} are roads a published theorem has closed, ${m} ${m === 1 ? 'is measured and waits' : 'are measured and wait'} for a proof, ${n('OPEN')} are open for you.`;
}
export const piece = (label, heading) => /^\s*Blocked:/.test(heading || '') ? 'BLOCKED' : label;
export const piecesIn = html => [...html.matchAll(/<div class="row"><span class="tag [a-z]+">([A-Z]+)<\/span><div><b>([^<]*)/g)].map(m => piece(m[1], m[2]));
if (typeof document !== 'undefined') {
  const out = document.getElementById('tally');
  const tags = [...document.querySelectorAll('.founders .row')].map(r => [r.querySelector(':scope > .tag'), r.querySelector(':scope > div > b')])
    .filter(([t]) => t).map(([t, b]) => piece(t.textContent.trim(), b?.textContent));
  if (out && tags.length) out.textContent = tally(tags);
}
