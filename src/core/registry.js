// A registry is a named list of plug-ins: courses, path node types, exercises, item kinds.
// Each entry is one object, found by one of its fields (its `type` unless told
// otherwise): pass the field's name, or a function that reads the key from an entry.

const byType = (entry) => entry?.type;

export function makeRegistry(key = byType) {
  const keyOf = typeof key === 'function' ? key : (entry) => entry?.[key];
  const entries = new Map();
  return {
    register(entry) {
      const k = keyOf(entry);
      if (!k) throw new Error('registry: entry has no key');
      if (entries.has(k)) throw new Error(`registry: "${k}" is already registered`);
      entries.set(k, entry);
      return entry;
    },
    get(k) { return entries.get(k); },
    list() { return [...entries.values()]; },
  };
}
