// Starting word lessons and reviews: build the queue, hand it to the runner.
// The runner gives them hearts, XP, the streak and spaced repetition, as for kana.
import * as store from '../../store.js';
import { hasVoice } from '../../speech.js';
import { run } from '../../core/runner.js';
import { buildWordLesson, buildWordReview, dueWords } from './lesson.js';
import { lessonById } from './path.js';

export function startWordLesson(lessonId) {
  const st = store.get();
  const queue = buildWordLesson(lessonId, st.items, { voice: hasVoice(), sayIt: st.settings.sayIt });
  const { group, lesson } = lessonById(lessonId);
  run({ kind: 'lesson', lessonId, title: lesson.type === 'review' ? `${group.title} review` : group.title, queue, retry: () => startWordLesson(lessonId) });
}

export function startWordPractice() {
  const st = store.get();
  const ids = dueWords(st.items);
  if (!ids.length) return;
  const queue = buildWordReview(ids, st.items, { voice: hasVoice(), size: Math.max(8, Math.min(14, ids.length * 2)) });
  run({ kind: 'practice', title: 'Review', queue, retry: startWordPractice });
}
