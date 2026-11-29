// Item kinds. An item's id starts with its kind's prefix (`h:あ`, `k:ア`, later
// `w:いぬ`), and the kind tells the runner how to find, say and show the item:
//   { prefixes: ['h:', 'k:'], item(id), speakText(item), verdict(item), chip(item) }
// verdict(item) is the HTML after the verdict's headline ("Correct", "Not quite");
// chip(item) is the inside of the item's cell on the finish screen.
import { makeRegistry } from './registry.js';

const byPrefix = makeRegistry('prefix');

export function registerKind(kind) {
  for (const prefix of kind.prefixes) byPrefix.register({ prefix, kind });
  return kind;
}

const prefixOf = (id) => String(id).slice(0, String(id).indexOf(':') + 1);

/** The kind of an item id, or undefined if no kind has its prefix. */
export function kindOf(id) {
  return byPrefix.get(prefixOf(id))?.kind;
}

export const kinds = () => [...new Set(byPrefix.list().map((e) => e.kind))];

/** Any item, by id. */
export const itemOf = (id) => kindOf(id)?.item(id);
