// SPDX-License-Identifier: MPL-2.0
const root = document.documentElement;
const $ = selector => document.querySelector(selector);
const titles = {en:document.title, ru:document.body.dataset.titleRu || 'LoopNotch — Проверка сессий ИИ-агентов'};
const params = new URLSearchParams(location.search);
const words = [...document.querySelectorAll('[data-ru]')].map(el => [el, el.textContent]);
const tabs = [...document.querySelectorAll('.tabs button')];
let ru = (params.get('lang') || navigator.language).toLowerCase().startsWith('ru');
let dark = params.has('theme') ? params.get('theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
function render() {
  const language = ru ? 'ru' : 'en';
  root.lang = language;
  root.classList.toggle('dark', dark);
  document.title = titles[language];
  for (const [el, en] of words) el.textContent = ru ? el.dataset.ru : en;
  document.querySelectorAll('[data-ru-label]').forEach(el => {
    el.dataset.enLabel ||= el.getAttribute('aria-label');
    el.setAttribute('aria-label', ru ? el.dataset.ruLabel : el.dataset.enLabel);
  });
  $('#lang').ariaLabel = ru ? 'Switch to English' : 'Переключить на русский';
  $('#mode').ariaLabel = ru ? 'Тёмная тема' : 'Dark theme';
  $('#mode').setAttribute('aria-pressed',String(dark));
  if ($('#preview')) $('#preview').href = $('#preview img').src = 'images/branches-' + language + '.png';
  document.querySelectorAll('a[href*="guide.html"], a[data-local]').forEach(a => {
    const url = new URL(a.href);
    url.search = new URLSearchParams({lang:language, theme:dark?'dark':'light'});
    a.href = url.href;
  });
}
$('#lang').onclick = () => { ru = !ru; render(); };
$('#mode').onclick = () => { dark = !dark; render(); };
tabs.forEach((tab, i) => tab.onclick = () => {
  tabs.forEach(b => {
    b.classList.toggle('active', b===tab);
    b.setAttribute('aria-pressed', String(b===tab));
  });
  $('.runs').hidden = i===1;
  $('.handoff').hidden = i===0;
});
if ($('.handoff button')) $('.handoff button').onclick = async function(){
  try {
    await navigator.clipboard.writeText($('.handoff p').textContent);
    this.textContent = ru ? 'Скопировано' : 'Copied';
  } catch {
    const selection = getSelection();
    selection.selectAllChildren($('.handoff p'));
    this.textContent = ru ? 'Скопируйте выделенный текст' : 'Copy the selected text';
  }
  setTimeout(render, 2200);
};
render();
