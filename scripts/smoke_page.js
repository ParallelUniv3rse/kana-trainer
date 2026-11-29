// Injected into the app by smoke.mjs. Answers whatever exercise is on screen.
(() => {
  // Seeded Math.random, so a run is repeatable.
  let seed = 7;
  Math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // A stand-in Japanese voice that records what it is asked to say, so that
  // listening exercises appear on every machine and can be answered.
  const spoken = [];
  const voice = { lang: 'ja-JP', localService: true, name: 'smoke' };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [voice], speak: (u) => spoken.push(u.text), cancel() {}, addEventListener() {} },
  });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };

  /**
   * Answers the current exercise and presses Check. With `miss`, answers wrong
   * where that is possible. Tracing is returned as screen points for the
   * caller to draw with a real pointer.
   */
  async function solve(miss = false) {
    const { ITEMS } = await import(new URL('src/data/kana.js', document.baseURI).href);
    const stage = document.querySelector('.lesson .stage');
    const type = stage.className.match(/ex-([\w-]+)/)[1];
    const check = () => document.querySelector('.foot .check').click();
    const byKana = (kana) => Object.values(ITEMS).find((i) => i.kana === kana);
    let missed = false;
    const choose = (isRight) => {
      const opts = [...stage.querySelectorAll('.opt')];
      const b = opts.find((o) => isRight(o.dataset.v) !== miss);
      if (!b) throw new Error(`${type}: no ${miss ? 'wrong' : 'right'} option on screen`);
      missed = miss;
      b.click();
      check();
    };

    if (type === 'pick-reading') {
      const it = byKana(stage.querySelector('.big-kana .jp').textContent);
      choose((v) => v === it.romaji);
    } else if (type === 'pick-char') {
      const romaji = stage.querySelector('.prompt').textContent.match(/“(.+)”/)[1];
      choose((v) => ITEMS[v].romaji === romaji);
    } else if (type === 'listen') {
      stage.querySelector('.sound.big').click();
      const heard = spoken[spoken.length - 1];
      choose((v) => ITEMS[v].kana === heard);
    } else if (type === 'type') {
      const input = stage.querySelector('.romaji-input');
      input.value = miss ? 'zzz' : byKana(stage.querySelector('.big-kana .jp').textContent).romaji;
      missed = miss;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      check();
    } else if (type === 'match') {
      for (const l of stage.querySelectorAll('.col.l .m')) {
        l.click();
        stage.querySelector(`.col.r .m[data-id="${l.dataset.id}"]`).click();
      }
    } else if (type === 'trace') {
      const svg = stage.querySelector('svg.trace');
      // The board takes input only once it has placed the start dot.
      for (let i = 0; i < 100 && !svg.querySelector('.start-dot[cx]'); i++) await new Promise((ok) => setTimeout(ok, 50));
      svg.scrollIntoView({ block: 'center' });
      const toScreen = svg.getScreenCTM();
      const strokes = [...svg.querySelectorAll('.ghost')].map((path) => {
        const len = path.getTotalLength();
        return Array.from({ length: 24 }, (_, i) => {
          const p = path.getPointAtLength((len * i) / 23).matrixTransform(toScreen);
          return [p.x, p.y];
        });
      });
      return { type, missed, strokes };
    } else if (type !== 'intro') {
      throw new Error(`smoke_page.js does not know the exercise type "${type}"`);
    }
    return { type, missed };
  }

  window.__smoke = { solve };
})();
