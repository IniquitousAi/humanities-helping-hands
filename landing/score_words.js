export const SHOW = [['proven_facts', 'facts in the Atlas'], ['proven_by_lean', 'of them checked by Lean, a proof checker'],
  ['proven_from_mathlib', 'of those, known theorems found in Mathlib (not proved here)'],
  ['proven_by_browser', 'of them checked by exact math in your browser'], ['root_chains_proven', 'of them Proven (their exact math checked by Lean)'],
  ['root_chains_numbers_only', 'of them Reasoned (only their numbers checked)'],
  ['open_problem_pieces_proven', 'known P vs NP pieces machine-checked here (P vs NP itself: OPEN)'], ['open_problem_pieces_measured', 'P vs NP pieces measured here, not proven'],
  ['open_problem_pieces_blocked', 'roads to P vs NP closed by a published theorem'], ['open_problem_pieces_open', 'P vs NP pieces still open, P vs NP itself one of them'],
  ['median_minutes_to_proven_answer', 'minutes from question to proven answer'],
  ['agent_test_calls', 'test calls by our own AI agents (simulated, not outside use)'], ['agent_test_wrong_latest', 'wrong labels in their latest round']];

export const LABELS = [['label_proven', 'labeled PROVEN'], ['label_measured', 'labeled MEASURED'],
  ['label_reasoned', 'labeled REASONED'], ['label_guess', 'labeled GUESS']];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const labelKeys = row => Object.keys(row || {}).filter(k => k.startsWith('label_')).sort().join();
export const sameRule = (now, prev) => !!prev && labelKeys(now) === labelKeys(prev);
export const sinceWords = (now, prev, k) => {
  if (!prev || now?.[k] == null || prev[k] == null) return '';
  if (k.startsWith('label_') && !sameRule(now, prev)) return `counted a new way since ${prev.day}`;
  const ch = now[k] - prev[k];
  return `${ch >= 0 ? '+' : ''}${ch} since ${prev.day}`;
};
const since = (now, prev, k) => `<small>${esc(sinceWords(now, prev, k))}</small>`;
export const tileHtml = (now, rules, list = SHOW, prev = null) => list.map(([k, words]) => now[k] == null
  ? `<div class="score-cell" title="${esc(rules[k])}"><b class="none">not measured</b> <span>${esc(words)}</span></div>`
  : `<div class="score-cell" title="${esc(rules[k])}"><b>${now[k].toLocaleString('en-US')}</b> <span>${esc(words)}</span>${since(now, prev, k)}</div>`).join('');
