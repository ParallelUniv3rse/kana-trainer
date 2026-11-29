// A registry is a named list of plug-ins: courses, path node types, exercises, item kinds.
// Each entry is one object, found by one of its fields (`type` unless told otherwise).

export function makeRegistry(key = 'type') {
  const entries = new Map();
  return {
    register(entry) {
      const k = entry?.[key];
      if (!k) throw new Error(`registry: entry has no ${key}`);
      if (entries.has(k)) throw new Error(`registry: ${key} "${k}" is already registered`);
      entries.set(k, entry);
      return entry;
    },
    get(k) { return entries.get(k); },
    list() { return [...entries.values()]; },
  };
}
