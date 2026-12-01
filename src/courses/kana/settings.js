// The kana course's section of the Settings screen.
import { ITEMS } from '../../data/kana.js';
import * as store from '../../store.js';
import { isLearned } from '../../srs.js';
import { hasVoice, voicesChecked } from '../../speech.js';
import { h, isStandalone } from '../../core/dom.js';

export function settingsSection({ render }) {
  const st = store.get();
  const voiceMsg = !voicesChecked()
    ? 'Checking for a Japanese voice…'
    : hasVoice()
      ? 'Using your device’s Japanese voice. It works offline.'
      : 'No Japanese voice found on this device, so listening exercises are off. Add a Japanese voice in your device’s speech or accessibility settings, then reopen the app.';
  const learnedCount = Object.keys(ITEMS).filter((id) => isLearned(st.items[id])).length;
  const list = h(`<div class="settings-list">
    <label class="setting"><span><b>Sound</b><small>${voiceMsg}</small></span>
      <input type="checkbox" role="switch" data-k="sound" ${st.settings.sound ? 'checked' : ''}></label>
    <div class="setting stack"><span><b>Daily goal</b><small>XP per day. A lesson gives 10, or 15 with no mistakes.</small></span>
      <div class="seg small">${[10, 20, 30, 50].map((g) => `<button data-goal="${g}" aria-pressed="${st.settings.dailyGoal === g}">${g}</button>`).join('')}</div></div>
    <label class="setting"><span><b>Unlock all lessons</b><small>For when you already know some kana and want to skip ahead.</small></span>
      <input type="checkbox" role="switch" data-k="unlockAll" ${st.settings.unlockAll ? 'checked' : ''}></label>
    <div class="setting"><span><b>Offline</b><small class="offline-status">Checking…</small></span></div>
    <div class="setting stack"><span><b>Progress</b><small>${learnedCount} of ${Object.keys(ITEMS).length} characters learned, ${st.xp} XP in total. Saved on this device only.</small></span>
      <button class="btn danger-quiet" data-act="reset">Reset progress</button></div>
  </div>`);
  list.addEventListener('change', (e) => {
    const k = e.target.dataset.k;
    if (k) store.setSetting(k, e.target.checked);
  });
  list.addEventListener('click', (e) => {
    const g = e.target.closest('button[data-goal]');
    if (g) { store.setSetting('dailyGoal', Number(g.dataset.goal)); render(); return; }
    const r = e.target.closest('button[data-act="reset"]');
    if (r) {
      if (r.dataset.confirm) { store.reset(); render(); return; }
      r.dataset.confirm = '1';
      r.textContent = 'Tap again to erase everything';
      r.classList.add('armed');
    }
  });
  offlineStatus().then((msg) => { const s = list.querySelector('.offline-status'); if (s) s.textContent = msg; });
  return [list];
}

/**
 * The credits and the app version, at the foot of Settings. A separate section
 * so other courses' settings (Words) sit between kana's and the credits.
 */
export function creditsSection() {
  const credits = h(`<p class="credits muted">Stroke order data from <a href="https://kanjivg.tagaini.net" rel="noopener">KanjiVG</a> by Ulrich Apel (CC BY-SA 3.0). Typeface: Noto Sans JP (SIL Open Font License).</p>`);
  storedVersion().then((v) => {
    if (v && credits.isConnected) credits.after(h(`<p class="app-version muted">Version ${v}</p>`));
  });
  return [credits];
}

// The name of the newest kana- cache on this device, which is the service worker's VERSION.
async function storedVersion() {
  if (!('serviceWorker' in navigator) || typeof caches === 'undefined') return null;
  try {
    const num = (k) => Number((k.match(/(\d+)$/) || [])[1] || 0);
    const keys = (await caches.keys()).filter((k) => k.startsWith('kana-'));
    return keys.sort((a, b) => num(b) - num(a))[0] || null;
  } catch (e) {
    return null;
  }
}

async function offlineStatus() {
  if (!('serviceWorker' in navigator)) return 'This browser can’t store the app for offline use.';
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const keys = await caches.keys();
    if (reg?.active && keys.some((k) => k.startsWith('kana-'))) {
      return isStandalone() ? 'Ready. Everything is stored on this device.' : 'Stored on this device. Add it to your home screen to open it without internet.';
    }
    return 'Not stored yet. Keep the app open for a moment while online.';
  } catch (e) {
    return 'Couldn’t check offline storage.';
  }
}
