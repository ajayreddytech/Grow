import { motion } from 'framer-motion';
import { Library, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState, SectionHeader } from '../components/EntryCard';
import { useApp } from '../context/AppContext';
import { searchEntries, whereLabel } from '../lib/duplicates';
import { bucketLook } from '../lib/bucketLook';
import { defaultBucketId, type Entry, type LearningBucket } from '../lib/types';
import { fmtDate } from '../lib/utils';

const plural = (n: number) => (n === 1 ? 'learning' : 'learnings');

/** The bucket a learning is shown under: its own bucket if it still exists, otherwise the default one. */
const bucketOf = (e: Entry, buckets: LearningBucket[], home: string | null) =>
  buckets.find((b) => b.id === e.group) ?? buckets.find((b) => b.id === home) ?? null;

const newestFirst = (a: Entry, b: Entry) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();

/**
 * Every learning you have logged, in one numbered list, newest first. Typing in the search bar looks
 * through everything you have saved (learnings, Prabhupada, mentors, workshops, life lessons), so you
 * can check whether something is already there.
 */
export function CompendiumSection() {
  const { entries, learningBuckets } = useApp();
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;

  const learnings = useMemo(
    () => entries.filter((e) => e.bucket === 'learning').sort(newestFirst),
    [entries],
  );

  const matches = useMemo(() => searchEntries(query, entries).sort(newestFirst), [query, entries]);

  const home = defaultBucketId(learningBuckets);

  return (
    <div>
      <SectionHeader eyebrow="Compendium" title="Everything you learnt">
        {learnings.length > 0 ? `${learnings.length} ${plural(learnings.length)} in the order you logged them, newest first.` : undefined}
      </SectionHeader>

      <div className="mb-5 flex items-center gap-2">
        <div className="relative w-full">
          <Search className="muted pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search everything you have saved"
            aria-label="Search everything you have saved"
            maxLength={200}
            className="input w-full py-3 pl-10 pr-10 text-base"
          />
          {searching && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="muted absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 hover:bg-ink-900/5 dark:hover:bg-white/5"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {searching ? (
        <>
          <p className="mb-3 text-sm font-semibold">
            {matches.length > 0 ? (
              <span className="text-amber-700 dark:text-amber-300">
                Already saved: {matches.length} {matches.length === 1 ? 'match' : 'matches'} for “{query.trim()}”
              </span>
            ) : (
              <span className="text-leaf-700 dark:text-leaf-300">Not saved yet. “{query.trim()}” is not in anything you have logged.</span>
            )}
          </p>
          {matches.length > 0 && (
            <ul className="card divide-y divide-ink-900/5 overflow-hidden rounded-3xl dark:divide-white/5">
              {matches.map((e) => (
                <li key={e.id} className="px-5 py-4 sm:px-6">
                  <p className="text-[15px] leading-relaxed">{e.title}</p>
                  <p className="muted mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <time dateTime={e.timestamp}>{fmtDate(e.timestamp)}</time>
                    <span aria-hidden>·</span>
                    <span className="font-semibold">{whereLabel(e, learningBuckets)}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : learnings.length === 0 ? (
        <EmptyState icon={<Library className="h-7 w-7" />} title="Nothing compiled yet">
          Log a learning in the Grow section and it will appear here, in order.
        </EmptyState>
      ) : (
        <ol className="card divide-y divide-ink-900/5 overflow-hidden rounded-3xl dark:divide-white/5">
          {learnings.map((e, i) => {
            const bucket = bucketOf(e, learningBuckets, home);
            const look = bucket ? bucketLook(bucket.name, bucket.icon) : null;
            return (
              <motion.li
                key={e.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 20) * 0.02 }}
                className="flex gap-4 px-5 py-4 sm:px-6"
              >
                <span className="font-display mt-0.5 w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-leaf-700 dark:text-leaf-300">
                  {i + 1}.
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] leading-relaxed">{e.title}</p>
                  <p className="muted mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <time dateTime={e.timestamp}>{fmtDate(e.timestamp)}</time>
                    {bucket && look && (
                      <>
                        <span aria-hidden>·</span>
                        <span className="font-semibold">
                          {look.emoji} {bucket.name}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
