// The words course's section of the Settings screen: four toggles, saved in
// the store's settings next to kana's (romaji, peek, sayIt, quiet).
import * as store from '../../store.js';
import { h } from '../../core/dom.js';

export const WORD_SETTINGS = [
  { k: 'romaji', name: 'Rōmaji', note: 'Show rōmaji under the kana of each word.' },
  { k: 'peek', name: 'English peek', note: 'A Peek button on word cards that shows the word in English.' },
  { k: 'sayIt', name: 'Say it', note: 'After a new word, say it out loud, then hear it again.' },
  { k: 'quiet', name: 'Quiet', note: 'Mouth new words instead of hearing them first. For trains and late nights.' },
];

export function settingsSection() {
  const st = store.get().settings;
  const head = h('<h2 class="settings-head">Words</h2>');
  const list = h(`<div class="settings-list words-settings">${WORD_SETTINGS.map(({ k, name, note }) => `
    <label class="setting"><span><b>${name}</b><small>${note}</small></span>
      <input type="checkbox" role="switch" data-k="${k}" ${st[k] ? 'checked' : ''}></label>`).join('')}
  </div>`);
  list.addEventListener('change', (e) => {
    const k = e.target.dataset.k;
    if (k) store.setSetting(k, e.target.checked);
  });
  return [head, list];
}
