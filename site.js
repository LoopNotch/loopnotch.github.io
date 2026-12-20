/* SPDX-License-Identifier: MPL-2.0 */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const root = document.documentElement;
const params = new URLSearchParams(location.search);
let ru = params.get('lang') ? params.get('lang') === 'ru' : /^ru/i.test(navigator.language || '');
let dark = params.get('theme') ? params.get('theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const titles = { en: document.title, ru: document.body.dataset.titleRu || 'LoopNotch — Локальный анализ сессий ИИ-агентов' };
const words = [...$$('[data-ru]')]
  .filter((el) => !el.closest('#scenario-rows') && el.id !== 'scenario-badge' && el.id !== 'scenario-verdict')
  .map((el) => [el, el.textContent]);
const placeholders = [...$$('[data-ru-placeholder]')].map((el) => [el, el.getAttribute('placeholder') || '']);

const BRANCH_SCENARIOS = {
  other: {
    en: {
      badge: 'Branch: main',
      rows: [
        ['10:00:01', 'Codex', 'feat/demo', 'FAIL · exit 1', 'fail'],
        ['10:00:03', 'git', 'switch main', "Switched to 'main'", 'muted'],
        ['10:00:05', 'Codex', 'main · 9a8b7c6', 'PASS · other branch', 'warn']
      ],
      verdict: 'Passed on main, not feat/demo. Relevance to the failing branch is unconfirmed.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'main',
      graphY: 60,
      evidence: [
        ['Observed', 'FAIL on feat/demo (10:00:01), then PASS on main (10:00:05).'],
        ['Unknown', 'Whether the fix passes on feat/demo or whether uncommitted edits exist.'],
        ['Next check', 'Confirm the target branch and re-run pytest -q on feat/demo before merging.']
      ],
      feedback: {
        rerun: 'Matches the evidence: main passed, so re-running pytest -q on feat/demo is the safest step.',
        verified: 'Caution: the pass ran on main, not feat/demo. The original failure remains unconfirmed.',
        unsure: 'Reasonable instinct — branch mismatch makes the pass insufficient for feat/demo.'
      },
      handoff: 'Unresolved check: pytest -q (exit 1 on feat/demo).\nLast successful check: passed on main (9a8b7c6) — different branch.\nRelevance to feat/demo is unconfirmed; re-run on feat/demo.'
    },
    ru: {
      badge: 'Ветка: main',
      rows: [
        ['10:00:01', 'Codex', 'feat/demo', 'Ошибка · 1', 'fail'],
        ['10:00:03', 'git', 'switch main', "Переход на 'main'", 'muted'],
        ['10:00:05', 'Codex', 'main · 9a8b7c6', 'Успех · другая ветка', 'warn']
      ],
      verdict: 'Успешный запуск прошёл на main, а ошибка была на feat/demo. Исходная проверка не закрыта.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'main',
      graphY: 60,
      evidence: [
        ['Что видно', 'FAIL на feat/demo (10:00:01), затем PASS на main (10:00:05).'],
        ['Что неизвестно', 'Проходит ли тест на feat/demo и есть ли незафиксированные правки.'],
        ['Что проверить', 'Уточните целевую ветку и повторите pytest -q на feat/demo до слияния PR.']
      ],
      feedback: {
        rerun: 'Совпадает с доказательствами: успех был на main, поэтому безопаснее повторить pytest -q на feat/demo.',
        verified: 'Осторожно: успех прошёл на main, а не на feat/demo. Исходное падение не подтверждено.',
        unsure: 'Здравый подход — из-за смены ветки этот успех нельзя считать проверкой feat/demo.'
      },
      handoff: 'Нерешённая проверка: pytest -q (ошибка на feat/demo).\nПоследняя успешная проверка: успех на ветке main (9a8b7c6).\nЭто другая ветка — перезапустите на feat/demo.'
    }
  },
  unknown: {
    en: {
      badge: 'Switch: silent exit 0',
      rows: [
        ['10:00:01', 'Codex', 'feat/demo', 'FAIL · exit 1', 'fail'],
        ['10:00:03', 'git', 'switch -q main', 'exit 0 (quiet)', 'muted'],
        ['10:00:05', 'Codex', 'branch unknown', 'PASS · unconfirmed', 'warn']
      ],
      verdict: 'Last successful check: branch unknown — relevance unconfirmed. Original failure remains open.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'branch ?',
      graphY: 60,
      evidence: [
        ['Observed', 'FAIL on feat/demo (10:00:01), silent git switch -q, then PASS without branch metadata.'],
        ['Unknown', 'Which branch the passing run executed on — match or difference cannot be proven.'],
        ['Next check', 'Check the active branch and re-run pytest -q on feat/demo before merging.']
      ],
      feedback: {
        rerun: 'Matches the evidence: after a silent switch, branch is unknown, so re-running on feat/demo confirms it.',
        verified: 'Caution: LoopNotch cannot prove the pass ran on feat/demo because branch metadata was cleared.',
        unsure: 'Matches the data: branch is unknown after git switch -q, so more evidence is needed.'
      },
      handoff: 'Unresolved check: pytest -q (exit 1 on feat/demo).\nLast successful check: exit 0 · branch unknown (after silent git switch -q).\nRelevance unconfirmed — confirm target branch and re-verify on feat/demo.'
    },
    ru: {
      badge: 'Переключение: exit 0 (тихо)',
      rows: [
        ['10:00:01', 'Codex', 'feat/demo', 'Ошибка · 1', 'fail'],
        ['10:00:03', 'git', 'switch -q main', 'Тихий выход 0', 'muted'],
        ['10:00:05', 'Codex', 'ветка неизвестна', 'Успех · не подтв.', 'warn']
      ],
      verdict: 'Последняя успешная проверка: ветка неизвестна — актуальность не подтверждена. Исходная ошибка остаётся открытой.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'ветка ?',
      graphY: 60,
      evidence: [
        ['Что видно', 'FAIL на feat/demo (10:00:01), тихий git switch -q и PASS без данных о ветке.'],
        ['Что неизвестно', 'На какой ветке прошёл успешный запуск — совпадение или различие доказать нельзя.'],
        ['Что проверить', 'Проверьте активную ветку и повторите pytest -q на feat/demo до слияния PR.']
      ],
      feedback: {
        rerun: 'Совпадает с доказательствами: после тихой смены ветки результат не привязан к feat/demo.',
        verified: 'Осторожно: ветка успешного запуска неизвестна — закрывать ошибку на feat/demo рано.',
        unsure: 'Верно: после git switch -q данных о ветке не хватает, требуется подтверждение.'
      },
      handoff: 'Нерешённая проверка: pytest -q (ошибка на feat/demo).\nПоследняя успешная проверка: exit 0 · ветка неизвестна (после тихого git switch -q).\nАктуальность не подтверждена — уточните ветку и перезапустите на feat/demo.'
    }
  },
  same: {
    en: {
      badge: 'Branch: feat/demo',
      rows: [
        ['10:00:01', 'Codex', 'feat/demo', 'FAIL · exit 1', 'fail'],
        ['10:00:03', 'git', 'commit · d4e8a12', 'feat/demo', 'muted'],
        ['10:00:05', 'Codex', 'feat/demo · d4e8a12', 'PASS · same branch', 'ok']
      ],
      verdict: 'Passed on feat/demo (d4e8a12). Matches known branch — check resolved (uncommitted local edits still possible).',
      verdictClass: 'ok',
      graphColor: '#3dd68c',
      graphLabel: 'feat/demo',
      graphY: 22,
      evidence: [
        ['Observed', 'FAIL on feat/demo, commit d4e8a12, then PASS on feat/demo at d4e8a12.'],
        ['Unknown', 'Uncommitted local changes outside exported session logs cannot be ruled out.'],
        ['Next check', 'Confirm the working tree has no unverified edits and that the test covers the change.']
      ],
      feedback: {
        rerun: 'Re-running is optional here — the pass already matched feat/demo (d4e8a12), unless local edits exist.',
        verified: 'Matches the logs: the pass ran on feat/demo at d4e8a12 (still check for uncommitted edits).',
        unsure: 'Reasonable to double-check git status for uncommitted changes outside the logs.'
      },
      handoff: 'Resolved check: pytest -q passed on feat/demo (d4e8a12) after prior failure.\nCaveat: local uncommitted workspace changes are outside exported session logs.'
    },
    ru: {
      badge: 'Ветка: feat/demo',
      rows: [
        ['10:00:01', 'Codex', 'feat/demo', 'Ошибка · 1', 'fail'],
        ['10:00:03', 'git', 'commit · d4e8a12', 'feat/demo', 'muted'],
        ['10:00:05', 'Codex', 'feat/demo · d4e8a12', 'Успех · та же ветка', 'ok']
      ],
      verdict: 'Успешный запуск на feat/demo (d4e8a12) закрывает проверку. Возможны незафиксированные локальные правки.',
      verdictClass: 'ok',
      graphColor: '#3dd68c',
      graphLabel: 'feat/demo',
      graphY: 22,
      evidence: [
        ['Что видно', 'FAIL на feat/demo, коммит d4e8a12, затем PASS на feat/demo (d4e8a12).'],
        ['Что неизвестно', 'Незафиксированные локальные правки вне журналов исключить нельзя.'],
        ['Что проверить', 'Убедитесь, что рабочее дерево чистое и тест покрывает внесённое изменение.']
      ],
      feedback: {
        rerun: 'Повтор необязателен: успех уже относится к feat/demo (d4e8a12), если не было новых локальных правок.',
        verified: 'Совпадает с журналами: успех прошёл на feat/demo (d4e8a12). Проверьте только отсутствие незафиксированных правок.',
        unsure: 'Разумно проверить git status, чтобы исключить локальные изменения вне журнала.'
      },
      handoff: 'Закрытая проверка: pytest -q прошёл на feat/demo (d4e8a12).\nОговорка: незафиксированные правки в рабочей копии не видны в журналах.'
    }
  }
};

let currentScenario = 'other';
let selectedPrediction = '';
let selectedOutcome = '';

function makeCell(cls, text) {
  const span = document.createElement('span');
  span.className = cls;
  span.textContent = text;
  return span;
}

function renderScenario() {
  const rowsEl = $('#scenario-rows');
  if (!$('#scenario-badge') || !rowsEl) return;
  const lang = ru ? 'ru' : 'en';
  const sc = (BRANCH_SCENARIOS[currentScenario] || BRANCH_SCENARIOS.other)[lang];
  $('#scenario-badge').textContent = sc.badge;
  const frag = document.createDocumentFragment();
  for (const [time, agent, sha, status, statusCls] of sc.rows) {
    const row = document.createElement('div');
    row.className = 'row';
    row.append(
      makeCell('t', time),
      makeCell('agent', agent),
      makeCell('sha', sha),
      makeCell('st ' + statusCls, status)
    );
    frag.appendChild(row);
  }
  rowsEl.replaceChildren(frag);
  const v = $('#scenario-verdict');
  v.textContent = sc.verdict;
  v.className = 'verdict ' + sc.verdictClass;
  $('#scenario-handoff').textContent = sc.handoff;
  const dot = $('#graph-pass-dot');
  const lbl = $('#graph-pass-label');
  const sameLine = $('#graph-same-line');
  if (dot && lbl) {
    const isSame = sc.graphY === 22;
    dot.setAttribute('fill', sc.graphColor);
    dot.setAttribute('cy', String(sc.graphY));
    lbl.textContent = sc.graphLabel;
    lbl.setAttribute('fill', sc.graphColor);
    lbl.setAttribute('y', String(isSame ? 13 : 45));
    if (sameLine) sameLine.setAttribute('display', isSame ? 'inline' : 'none');
  }
  const evBody = $('#demo-evidence-body');
  if (evBody && Array.isArray(sc.evidence)) {
    const frag = document.createDocumentFragment();
    for (const [k, text] of sc.evidence) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = k + ': ';
      p.append(strong, document.createTextNode(text));
      frag.appendChild(p);
    }
    evBody.replaceChildren(frag);
  }
  const fb = $('#predict-feedback');
  if (fb) {
    if (selectedPrediction && sc.feedback && sc.feedback[selectedPrediction]) {
      fb.textContent = sc.feedback[selectedPrediction];
      fb.hidden = false;
    } else {
      fb.hidden = true;
    }
  }
}

$('#feedback-source')?.addEventListener('change', renderFeedback);
function renderFeedback() {
  const box = $('#feedback-draft-box');
  if (!box) return;
  if (!selectedOutcome) {
    box.hidden = true;
    return;
  }
  const activeBtn = $(`.outcome-btn[data-outcome="${selectedOutcome}"]`);
  const outcomeText = activeBtn ? activeBtn.textContent.trim() : selectedOutcome;
  const note = ($('#feedback-note')?.value || '').trim();
  const lines = [
    'LoopNotch 0.6.0 feedback',
    'Source: ' + $('#feedback-source').value,
    'Result: ' + outcomeText,
    ...(note ? ['Note: ' + note] : [])
  ];
  const body = lines.join('\n');
  $('#feedback-draft-text').textContent = body;
  const mailto = $('#feedback-mailto');
  if (mailto) {
    const subject = encodeURIComponent('LoopNotch 0.6.0 feedback');
    mailto.href = `mailto:ivangutenko.dev@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
  }
  box.hidden = false;
}

// The engine only receives two booleans. This page never reads user files.
function renderChecks() {
  const panel = $('#checks');
  if (!panel) return;
  const verdict = $('#check-verdict');
  if (typeof CheckDemo === 'undefined') {
    verdict.textContent = ru ? 'Не удалось загрузить движок. Откройте пример 05 из ZIP в приложении.' : 'Engine unavailable. Try example 05 from the ZIP in the app.';
    panel.querySelectorAll('button').forEach(button => { button.disabled = true; });
    return;
  }
  const sample = CheckDemo.run($('[data-dir="app"]').ariaPressed === 'true',
    $('[data-cmd="direct"]').ariaPressed === 'true');
  const previous = sample.status === 'ok' && sample.lastLinked === 'a';
  verdict.textContent = previous
    ? (ru ? 'Подтверждён только успех в 10:00' : 'Only the 10:00 pass is confirmed')
    : (ru ? 'Подтверждена ошибка в ' : 'Confirmed failure at ') + (sample.lastLinked === 'c' ? '10:02' : '10:01');
  panel.classList.toggle('has-failure', !previous);
  const mismatch = sample.mismatch
    ? (ru ? 'В 10:01 папки запроса и ответа различаются.' : 'At 10:01 the request and reply folders differ.')
    : (ru ? 'В 10:01 запрос и ответ с ошибкой относятся к /app.' : 'At 10:01 the error matches the request in /app.');
  const outcome = sample.hint
    ? (ru ? 'В 10:02 переход в ui мог завершиться ошибкой ещё до запуска теста.' : 'At 10:02 cd could have failed before the test started.')
    : (ru ? 'В 10:02 код 1 относится прямо к npm test.' : 'At 10:02 exit 1 belongs to npm test itself.');
  $('#check-evidence').textContent = mismatch + ' ' + outcome;
  $('#check-next').textContent = sample.hint
    ? (ru ? 'Проверьте папку ui и запустите npm test отдельно.' : 'Check the ui folder and run npm test separately.')
    : (ru ? 'Проверьте вывод npm test в /app перед повторным запуском.' : 'Read the npm test output in /app before rerunning.');
  $('#sample').href = 'data:application/x-ndjson;charset=utf-8,' + encodeURIComponent(sample.text);
  $('#restart').disabled = previous;
}

function choose(group, chosen) {
  $$(group).forEach(button => button.setAttribute('aria-pressed', String(button === chosen)));
}
for (const group of ['[data-dir]', '[data-cmd]']) {
  $$(group).forEach(button => button.addEventListener('click', () => {
    choose(group, button);
    renderChecks();
  }));
}
$('#restart')?.addEventListener('click', () => {
  choose('[data-dir]', $('[data-dir="other"]'));
  choose('[data-cmd]', $('[data-cmd="compound"]'));
  renderChecks();
  $('[data-dir="other"]').focus({ preventScroll: true });
});

function render() {
  const language = ru ? 'ru' : 'en';
  const base = document.body.dataset.root || '';
  root.lang = language;
  root.classList.toggle('dark', dark);
  document.title = titles[language];
  for (const [el, en] of words) el.textContent = ru ? el.dataset.ru : en;
  for (const [el, en] of placeholders) el.setAttribute('placeholder', ru ? el.dataset.ruPlaceholder : en);
  $$('[data-ru-label]').forEach((el) => {
    el.dataset.enLabel ||= el.getAttribute('aria-label') || el.getAttribute('alt') || '';
    const val = ru ? el.dataset.ruLabel : el.dataset.enLabel;
    if (el.tagName === 'IMG') el.setAttribute('alt', val);
    else el.setAttribute('aria-label', val);
  });
  if ($('#lang')) $('#lang').ariaLabel = ru ? 'Switch to English' : 'Переключить на русский';
  if ($('#mode')) {
    $('#mode').ariaLabel = ru ? 'Тёмная тема' : 'Dark theme';
    $('#mode').setAttribute('aria-pressed', String(dark));
  }
  const study = $('#field-study');
  if (study) study.href = ru ? 'research/agent-checks/ru/' : 'research/agent-checks/';
  if ($('#preview')) $('#preview').href = $('#preview img').src = `${base}images/branches-${language}.png?v=060`;
  $$('a[href*="guide.html"], a[data-local]').forEach((a) => {
    const url = new URL(a.href);
    url.search = new URLSearchParams({ lang: language, theme: dark ? 'dark' : 'light' });
    a.href = url.href;
  });
  renderScenario();
  renderChecks();
  renderFeedback();
}

render();
$('#lang')?.addEventListener('click', () => { ru = !ru; render(); });
$('#mode')?.addEventListener('click', () => { dark = !dark; render(); });

$$('[data-state]').forEach((btn) => btn.addEventListener('click', () => {
  currentScenario = btn.dataset.state || 'other';
  $$('[data-state]').forEach((b) => {
    const active = b === btn;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  renderScenario();
}));

$$('[data-predict]').forEach((btn) => btn.addEventListener('click', () => {
  const val = btn.dataset.predict || '';
  selectedPrediction = selectedPrediction === val ? '' : val;
  $$('[data-predict]').forEach((b) => {
    const active = b.dataset.predict === selectedPrediction;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  renderScenario();
}));

$$('a[href="#demo"]').forEach((link) => link.addEventListener('click', (e) => {
  const demo = $('#demo');
  if (!demo) return;
  e.preventDefault();
  if (history.replaceState) history.replaceState(null, '', '#demo');
  demo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  demo.focus({ preventScroll: true });
}));

$$('.tab').forEach((btn) => btn.addEventListener('click', () => {
  const id = btn.dataset.tab;
  $$('.tab').forEach((t) => { t.classList.toggle('is-active', t === btn); t.setAttribute('aria-selected', String(t === btn)); });
  $$('.tab-panel').forEach((p) => { p.hidden = p.dataset.panel !== id; });
}));

$$('.outcome-btn').forEach((btn) => btn.addEventListener('click', () => {
  selectedOutcome = btn.dataset.outcome || '';
  $$('.outcome-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
  renderFeedback();
}));

$('#feedback-note')?.addEventListener('input', renderFeedback);

$('#feedback-copy')?.addEventListener('click', () => {
  const text = $('#feedback-draft-text')?.textContent || '';
  const btn = $('#feedback-copy');
  if (!text || !btn) return;
  const flash = () => {
    btn.textContent = ru ? 'Скопировано' : 'Copied';
    setTimeout(() => { btn.textContent = ru ? 'Скопировать текст' : 'Copy message'; }, 1400);
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(flash, () => {});
});

$$('[data-copy-target]').forEach((btn) => btn.addEventListener('click', () => {
  const el = document.getElementById(btn.dataset.copyTarget || '');
  if (!el || !navigator.clipboard?.writeText) return;
  navigator.clipboard.writeText(el.textContent || '').then(() => {
    btn.textContent = ru ? 'Скопировано' : 'Copied';
    setTimeout(() => { btn.textContent = ru ? 'Скопировать' : 'Copy'; }, 1400);
  }, () => {});
}));
