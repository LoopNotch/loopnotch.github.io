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
  unknown: {
    en: {
      badge: 'Switch: silent exit 0',
      rows: [
        ['10:00:01', 'Codex', 'feat/auth-refresh', 'FAIL · exit 1', 'fail'],
        ['10:00:03', 'git', 'switch -q main', 'exit 0 (quiet)', 'muted'],
        ['10:00:05', 'Codex', 'branch unknown', 'PASS · unconfirmed', 'warn']
      ],
      verdict: 'Last successful check: branch unknown — relevance unconfirmed. Original failure remains open.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'branch ?',
      graphY: 64,
      handoff: 'Unresolved check: pytest -q (exit 1 on feat/auth-refresh).\nLast successful check: exit 0 · branch unknown (after silent git switch -q).\nRelevance unconfirmed — confirm target branch and re-verify on feat/auth-refresh.'
    },
    ru: {
      badge: 'Переключение: exit 0 (тихо)',
      rows: [
        ['10:00:01', 'Codex', 'feat/auth-refresh', 'Ошибка · 1', 'fail'],
        ['10:00:03', 'git', 'switch -q main', 'Тихий выход 0', 'muted'],
        ['10:00:05', 'Codex', 'ветка неизвестна', 'Успех · не подтв.', 'warn']
      ],
      verdict: 'Последняя успешная проверка: ветка неизвестна — актуальность не подтверждена. Исходная ошибка остаётся открытой.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'ветка ?',
      graphY: 64,
      handoff: 'Нерешённая проверка: pytest -q (ошибка на feat/auth-refresh).\nПоследняя успешная проверка: exit 0 · ветка неизвестна (после тихого git switch -q).\nАктуальность не подтверждена — уточните ветку и перезапустите на feat/auth-refresh.'
    }
  },
  other: {
    en: {
      badge: 'Switch: main confirmed',
      rows: [
        ['10:00:01', 'Codex', 'feat/auth-refresh', 'FAIL · exit 1', 'fail'],
        ['10:00:03', 'git', 'switch main', "Switched to 'main'", 'muted'],
        ['10:00:05', 'Codex', 'main · 9a8b7c6', 'PASS · other branch', 'warn']
      ],
      verdict: 'Passed on main, not feat/auth-refresh. Relevance to original failing branch unconfirmed.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'main',
      graphY: 64,
      handoff: 'Unresolved check: pytest -q (exit 1 on feat/auth-refresh).\nLast successful check: passed on main (9a8b7c6) — different branch.\nRelevance to feat/auth-refresh is unconfirmed; re-run on feat/auth-refresh.'
    },
    ru: {
      badge: 'Ветка: main',
      rows: [
        ['10:00:01', 'Codex', 'feat/auth-refresh', 'Ошибка · 1', 'fail'],
        ['10:00:03', 'git', 'switch main', "Переход на 'main'", 'muted'],
        ['10:00:05', 'Codex', 'main · 9a8b7c6', 'Успех · другая ветка', 'warn']
      ],
      verdict: 'Успешный запуск прошёл на main, а ошибка была на feat/auth-refresh. Исходная проверка не закрыта.',
      verdictClass: 'warn',
      graphColor: '#f7c96a',
      graphLabel: 'main',
      graphY: 64,
      handoff: 'Нерешённая проверка: pytest -q (ошибка на feat/auth-refresh).\nПоследняя успешная проверка: успех на ветке main (9a8b7c6).\nЭто другая ветка — перезапустите на feat/auth-refresh.'
    }
  },
  same: {
    en: {
      badge: 'Branch: feat/auth-refresh',
      rows: [
        ['10:00:01', 'Codex', 'feat/auth-refresh', 'FAIL · exit 1', 'fail'],
        ['10:00:03', 'git', 'commit · d4e8a12', 'feat/auth-refresh', 'muted'],
        ['10:00:05', 'Codex', 'feat/auth-refresh · d4e8a12', 'PASS · same branch', 'ok']
      ],
      verdict: 'Passed on feat/auth-refresh (d4e8a12). Matches known branch — check resolved (local uncommitted edits still possible).',
      verdictClass: 'ok',
      graphColor: '#3dd68c',
      graphLabel: 'feat/auth-refresh',
      graphY: 24,
      handoff: 'Resolved check: pytest -q passed on feat/auth-refresh (d4e8a12) after prior failure.\nCaveat: local uncommitted workspace changes are outside exported session logs.'
    },
    ru: {
      badge: 'Ветка: feat/auth-refresh',
      rows: [
        ['10:00:01', 'Codex', 'feat/auth-refresh', 'Ошибка · 1', 'fail'],
        ['10:00:03', 'git', 'commit · d4e8a12', 'feat/auth-refresh', 'muted'],
        ['10:00:05', 'Codex', 'feat/auth-refresh · d4e8a12', 'Успех · та же ветка', 'ok']
      ],
      verdict: 'Успешный запуск на feat/auth-refresh (d4e8a12) закрывает проверку. Возможны незафиксированные локальные правки.',
      verdictClass: 'ok',
      graphColor: '#3dd68c',
      graphLabel: 'feat/auth-refresh',
      graphY: 24,
      handoff: 'Закрытая проверка: pytest -q прошёл на feat/auth-refresh (d4e8a12).\nОговорка: незафиксированные правки в рабочей копии не видны в журналах.'
    }
  }
};

let currentScenario = 'unknown';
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
  const sc = (BRANCH_SCENARIOS[currentScenario] || BRANCH_SCENARIOS.unknown)[lang];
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
    const isSame = sc.graphY === 24;
    dot.setAttribute('fill', sc.graphColor);
    dot.setAttribute('cy', String(sc.graphY));
    lbl.textContent = sc.graphLabel;
    lbl.setAttribute('fill', sc.graphColor);
    lbl.setAttribute('y', String(isSame ? 13 : 49));
    if (sameLine) sameLine.setAttribute('display', isSame ? 'inline' : 'none');
  }
}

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
    'LoopNotch 0.4.2 feedback',
    'Result: ' + outcomeText,
    ...(note ? ['Note: ' + note] : [])
  ];
  const body = lines.join('\n');
  $('#feedback-draft-text').textContent = body;
  const mailto = $('#feedback-mailto');
  if (mailto) {
    const subject = encodeURIComponent('LoopNotch 0.4.2 feedback');
    mailto.href = `mailto:ivangutenko.dev@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;
  }
  box.hidden = false;
}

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
  if ($('#preview')) $('#preview').href = $('#preview img').src = `${base}images/branches-${language}.png?v=042`;
  $$('a[href*="guide.html"], a[data-local]').forEach((a) => {
    const url = new URL(a.href);
    url.search = new URLSearchParams({ lang: language, theme: dark ? 'dark' : 'light' });
    a.href = url.href;
  });
  renderScenario();
  renderFeedback();
}

render();
$('#lang')?.addEventListener('click', () => { ru = !ru; render(); });
$('#mode')?.addEventListener('click', () => { dark = !dark; render(); });

$$('[data-state]').forEach((btn) => btn.addEventListener('click', () => {
  currentScenario = btn.dataset.state || 'unknown';
  $$('[data-state]').forEach((b) => {
    const active = b === btn;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  renderScenario();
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
