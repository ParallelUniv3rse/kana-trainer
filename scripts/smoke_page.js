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
    const load = (f) => import(new URL(f, document.baseURI).href);
    const { ITEMS } = await load('src/data/kana.js');
    const stage = document.querySelector('.lesson .stage');
    const type = stage.className.match(/ex-([\w-]+)/)[1];
    const check = () => document.querySelector('.foot .check').click();
    const byKana = (kana) => Object.values(ITEMS).find((i) => i.kana === kana);
    let missed = false;
    // `press`: false where tapping the option answers by itself (karuta).
    const choose = (isRight, press = true) => {
      const opts = [...stage.querySelectorAll('.opt')];
      const b = opts.find((o) => isRight(o.dataset.v) !== miss);
      if (!b) throw new Error(`${type}: no ${miss ? 'wrong' : 'right'} option on screen`);
      missed = miss;
      b.click();
      if (press) check();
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
    } else if (WORD_TYPES.includes(type)) {
      return { type, missed: await solveWord(type, stage, choose, miss) };
    } else if (type !== 'intro') {
      throw new Error(`smoke_page.js does not know the exercise type "${type}"`);
    }
    return { type, missed };
  }

  // Word exercises (src/courses/words/exercises/). new-word and say-it need
  // nothing: the caller presses their footer button.
  const WORD_TYPES = ['new-word', 'say-it', 'listen-pick', 'what-is-this', 'karuta', 'baby-word', 'pairs', 'maru-batsu'];

  /** Answers a word exercise through `choose`. Returns whether it answered wrong on purpose. */
  async function solveWord(type, stage, choose, miss) {
    const load = (f) => import(new URL(f, document.baseURI).href);
    const { WORDS } = await load('src/courses/words/content.js');
    const { picture } = await load('src/courses/words/picture.js');
    // Pictures carry no text, so a picture is told apart by its drawing.
    const look = (spec) => picture(spec).innerHTML;
    const shownPic = (sel) => stage.querySelector(sel).innerHTML;
    const shownKana = (sel) => stage.querySelector(sel).getAttribute('aria-label');
    let missed = false;
    // choose() answers wrong when asked for a miss.
    const go = (isRight, press) => { choose(isRight, press); missed = miss; };

    if (type === 'listen-pick' || type === 'karuta') {
      stage.querySelector('.sound.big').click();
      const heard = spoken[spoken.length - 1];
      go((v) => WORDS[v].kana === heard, type !== 'karuta');
    } else if (type === 'what-is-this') {
      const shown = shownPic('.wit-pic .pic');
      go((v) => look(WORDS[v].pic) === shown);
    } else if (type === 'baby-word') {
      const baby = shownKana('.bw-baby .word-kana');
      go((v) => WORDS[v].roots.includes(baby));
    } else if (type === 'maru-batsu') {
      const w = WORDS[`w:${shownKana('.mb-card .word-kana')}`];
      const shown = shownPic('.mb-card .pic');
      const example = (w.maruBatsu || []).find(([, p]) => look(p) === shown);
      const mark = example ? example[0] : look(w.pic) === shown ? '⭕' : '❌';
      go((v) => v === mark);
    } else if (type === 'pairs') {
      // Always answers right; slips cost nothing, so there is no miss to make.
      for (const l of stage.querySelectorAll('.pairs .col.l .m')) {
        l.click();
        stage.querySelector(`.pairs .col.r .m[data-id="${l.dataset.id}"]`).click();
      }
    }
    return missed;
  }

  // What the stand-in voice was asked to say, in order.
  const said = () => spoken.slice();

  window.__smoke = { solve, said };
})();
