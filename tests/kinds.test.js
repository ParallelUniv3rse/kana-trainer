// Item kinds by id prefix (src/core/kinds.js) and the kana kind.
import { test, eq, ok } from './harness.js';
import { registerKind, kindOf, itemOf, kinds } from '../src/core/kinds.js';
import kanaKind from '../src/courses/kana/kind.js';

registerKind(kanaKind);

test('item kind for h:あ', () => {
  const kind = kindOf('h:あ');
  ok(kind === kanaKind, 'the kana kind');
  const item = itemOf('h:あ');
  eq([item.kana, item.romaji, item.script], ['あ', 'a', 'hiragana'], 'item');
  eq(kind.speakText(item), 'あ', 'speech');
  eq(kind.verdict(item), '<span class="jp" lang="ja">あ</span> is a', 'verdict');
  eq(kind.chip(item), '<span class="jp">あ</span><small>a</small>', 'chip');
});

test('item kind for k:ア', () => {
  const kind = kindOf('k:ア');
  ok(kind === kanaKind, 'the kana kind');
  const item = itemOf('k:ア');
  eq([item.kana, item.romaji, item.script], ['ア', 'a', 'katakana'], 'item');
  eq(kind.speakText(item), 'ア', 'speech');
  eq(kind.verdict(item), '<span class="jp" lang="ja">ア</span> is a', 'verdict');
  eq(kind.chip(item), '<span class="jp">ア</span><small>a</small>', 'chip');
  eq(kind.verdict(itemOf('k:シャ')), '<span class="jp" lang="ja">シャ</span> is sha', 'combo verdict');
});

test('item kinds: unknown prefixes find nothing', () => {
  eq(kindOf('w:いぬ'), undefined, 'w:');
  eq(kindOf('あ'), undefined, 'no prefix');
  eq(itemOf('x:1'), undefined, 'itemOf');
  eq(kinds().length, 1, 'one kind, registered once for two prefixes');
});
