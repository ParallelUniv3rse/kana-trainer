// Boot: register every course's plug-ins and start the router.
import COURSES from './courses/index.js';
import { onVoices } from './speech.js';
import * as router from './core/router.js';
import * as runner from './core/runner.js';
import { registerKind } from './core/kinds.js';

for (const course of COURSES) {
  router.addCourse(course);
  (course.exercises || []).forEach((ex) => runner.exercises.register(ex));
  (course.kinds || []).forEach(registerKind);
}

router.start(document.getElementById('app'), { say: runner.say });
onVoices(() => { if (!runner.active() && router.currentTab() === 'settings') router.render(); });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
