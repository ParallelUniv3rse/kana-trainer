// Starting kana lessons, reviews and drills: build the queue, hand it to the runner.
import { ITEMS } from '../../data/kana.js';
import * as store from '../../store.js';
import { hasVoice } from '../../speech.js';
import { run } from '../../core/runner.js';
import { buildLesson, buildReview, buildDrill, practiceIds, unitOfLesson } from './lesson.js';

export function startLesson(lessonId) {
  const st = store.get();
  const queue = buildLesson(lessonId, st.items, { voice: hasVoice() });
  const { unit, lesson } = unitOfLesson(lessonId);
  run({ kind: 'lesson', lessonId, title: lesson.review ? `${unit.title} review` : unit.title, queue, retry: () => startLesson(lessonId) });
}

export function startPractice(mistakesOnly) {
  const st = store.get();
  const ids = practiceIds(st.items, { mistakesOnly });
  if (!ids.length) return;
  const queue = buildReview(ids, st.items, { voice: hasVoice(), size: Math.max(8, Math.min(14, ids.length * 2)) });
  run({ kind: mistakesOnly ? 'mistakes' : 'practice', title: mistakesOnly ? 'Mistakes' : 'Review', queue, retry: () => startPractice(mistakesOnly) });
}

export function startDrill(ids) {
  const st = store.get();
  const saved = st.ui.drill || {};
  const list = (ids || saved.ids || []).filter((id) => ITEMS[id]);
  if (!list.length) return;
  const queue = buildDrill(list, st.items, { voice: hasVoice(), size: saved.size || 20 });
  run({ kind: 'drill', title: 'Drill', ids: list, queue, again: startDrill });
}
