import type { CategoryDoc, DocEntry } from './types';

type Pair = [en: string, ar: string];
type Prop = [name: string, type: string, en: string, ar: string];
type Key = [key: string, en: string, ar: string];

/** One entry written once in both languages. `ar` is what the /ar/components/ pages read. */
export function entry(name: string, desc: Pair, props: Prop[], react: string, more: { keys?: Key[]; a11y?: Pair; note?: Pair } = {}): DocEntry {
  return {
    id: name.toLowerCase(),
    name,
    description: desc[0],
    props: props.map(([n, t, en]) => [n, t, en]),
    keys: more.keys?.map(([k, en]) => [k, en]),
    a11y: more.a11y?.[0],
    note: more.note?.[0],
    code: { react },
    ar: {
      description: desc[1],
      props: props.map(([n, t, , ar]) => [n, t, ar]),
      keys: more.keys?.map(([k, , ar]) => [k, ar]),
      a11y: more.a11y?.[1],
      note: more.note?.[1],
    },
  };
}

export function category(slug: string, icon: string, en: NonNullable<CategoryDoc['ar']>, ar: NonNullable<CategoryDoc['ar']>, entries: DocEntry[]): CategoryDoc {
  return { slug, icon, ...en, ar, entries };
}
