// SPDX-License-Identifier: MPL-2.0
const sample = document.querySelector('.sample');
const ranking = document.querySelector('#ranking');
const sortOptions = sample.querySelectorAll('[data-sort]');
for (const button of sortOptions) {
  button.onclick = () => {
    const byTokens = button.dataset.sort === 'tokens';
    for (const option of sortOptions) option.setAttribute('aria-pressed',String(option === button));
    sample.classList.toggle('plain',!byTokens);
    ranking.prepend(document.getElementById(byTokens ? 'checkout' : 'export'));
    sample.querySelector('.total').hidden = !byTokens;
    sample.querySelector('.without').hidden = byTokens;
  };
}
const copyCommand = document.querySelector('#copy');
let resetLabel;
copyCommand.onclick = async () => {
  const command = document.querySelector('#command');
  const russian = document.documentElement.lang === 'ru';
  try {
    await navigator.clipboard.writeText(command.textContent);
    copyCommand.textContent = russian ? 'Скопировано' : 'Copied';
  } catch {
    window.getSelection().selectAllChildren(command);
    copyCommand.textContent = russian ? 'Скопируйте выделенное' : 'Copy selection';
  }
  clearTimeout(resetLabel);
  resetLabel = setTimeout(() => {
    copyCommand.textContent = document.documentElement.lang === 'ru' ? 'Скопировать' : 'Copy';
  },2200);
};
