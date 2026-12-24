import { defaultBucketId, BUCKETS, type Entry, type LearningBucket } from './types';

/** Lower case, no punctuation, single spaces: "Public-Speaking!" and "public speaking" compare equal. */
export const normaliseText = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** A shorter title must be at least this long before it counts as contained in a longer one. */
const MIN_PARTIAL = 6;

/** True when two texts are the same idea: equal after normalising, or one contains the other (shorter one ≥ 6 chars). */
export function isSameIdea(a: string, b: string): boolean {
  const na = normaliseText(a);
  const nb = normaliseText(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const [short, long] = na.length <= nb.length ? [na, nb] : [nb, na];
  return short.length >= MIN_PARTIAL && long.includes(short);
}

/** Saved entries, in any bucket, whose title is the same idea as the text. */
export const findExisting = (text: string, entries: Entry[]): Entry[] => entries.filter((e) => isSameIdea(text, e.title));

/** Saved entries, in any bucket, whose title contains the search text. Blank search gives nothing. */
export function searchEntries(query: string, entries: Entry[]): Entry[] {
  const q = normaliseText(query);
  if (!q) return [];
  return entries.filter((e) => normaliseText(e.title).includes(q));
}

/** Where an entry is kept, for display: "Mentors", "Workshops", or "Learning · <bucket name>". */
export function whereLabel(e: Entry, buckets: LearningBucket[]): string {
  if (e.bucket !== 'learning') return BUCKETS[e.bucket].label;
  const bucket = buckets.find((b) => b.id === e.group) ?? buckets.find((b) => b.id === defaultBucketId(buckets));
  return bucket ? `Learning · ${bucket.name}` : BUCKETS.learning.label;
}
