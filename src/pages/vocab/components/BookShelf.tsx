import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  BookOpen,
  Code2,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import type { WordBook, WordItem, WordStatus } from '../../../types';
import { getBookCoverSkin, type ThemePalette } from '../theme';

interface BookStats {
  total: number;
  known: number;
  fuzzy: number;
  fresh: number;
  customCount: number;
  percent: number;
}

interface BookShelfProps {
  books: WordBook[];
  words: WordItem[];
  wordStatus: Record<string, WordStatus>;
  currentBookId: string;
  palette: ThemePalette;
  onSelectBook: (book: WordBook) => void;
}

function computeBookStats(
  bookId: string,
  words: WordItem[],
  wordStatus: Record<string, WordStatus>,
): BookStats {
  let total = 0;
  let known = 0;
  let fuzzy = 0;
  let customCount = 0;

  for (const item of words) {
    if (item.bookId !== bookId) continue;
    total += 1;
    if (item.isCustom) customCount += 1;
    const status = wordStatus[item.id] ?? 'new';
    if (status === 'known') known += 1;
    else if (status === 'fuzzy') fuzzy += 1;
  }

  const fresh = Math.max(0, total - known - fuzzy);
  const percent = total > 0 ? Math.round((known / total) * 100) : 0;

  return { total, known, fuzzy, fresh, customCount, percent };
}

function getBookMotif(bookId: string) {
  if (bookId === 'kaoyan') return GraduationCap;
  if (bookId === 'cs') return Code2;
  return BookOpen;
}

export default function BookShelf({
  books,
  words,
  wordStatus,
  currentBookId,
  palette,
  onSelectBook,
}: BookShelfProps) {
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeEl = cardRefs.current[currentBookId];
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [currentBookId]);

  return (
    <section aria-label="词书书架" className="space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${palette.progressFill}`}
          />
          <h2 className="text-[13px] font-bold tracking-tight text-slate-800 dark:text-slate-100">
            精选词书架
          </h2>
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            · {books.length} 册
          </span>
        </div>
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          轻点封面切换
        </span>
      </div>

      {/* 横向实体书封质感滑动书架 */}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 pt-1">
        {books.map((book) => {
          const isActive = book.id === currentBookId;
          const stats = computeBookStats(book.id, words, wordStatus);
          const skin = getBookCoverSkin(book.id);
          const MotifIcon = getBookMotif(book.id);

          return (
            <motion.button
              key={book.id}
              ref={(el) => {
                cardRefs.current[book.id] = el;
              }}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              onClick={() => onSelectBook(book)}
              className={`group relative flex w-[238px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] border p-4 pl-5 text-left transition-all ${skin.surface} ${
                isActive
                  ? `${skin.activeBorder} -translate-y-0.5`
                  : 'border-slate-200/75 opacity-90 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)] hover:opacity-100 dark:border-slate-700/70'
              }`}
            >
              {/* 实体书脊彩带（左侧微立面） */}
              <span
                aria-hidden="true"
                className={`absolute bottom-2.5 left-1.5 top-2.5 w-1.5 rounded-full ${skin.spine} ${
                  isActive ? 'opacity-100' : 'opacity-45 group-hover:opacity-75'
                } transition-opacity`}
              />

              {/* 右下角淡淡的水印装饰图标 */}
              <MotifIcon
                aria-hidden="true"
                className={`pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 -rotate-12 transition-transform duration-300 group-hover:scale-105 ${skin.watermarkColor}`}
              />

              {/* 在学书签丝带（顶部悬挂弹入） */}
              {isActive && (
                <motion.span
                  initial={{ y: -14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className={`absolute right-3.5 top-0 inline-flex items-center gap-0.5 rounded-b-xl px-2 py-1 text-[10px] font-bold shadow-sm ${skin.ribbon}`}
                >
                  <Bookmark className="h-2.5 w-2.5 fill-current" />
                  在学
                </motion.span>
              )}

              <div className="relative z-10">
                {/* 词书分类小标签 */}
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${skin.tag}`}
                  >
                    {book.tag}
                  </span>
                  {stats.customCount > 0 && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800/80 dark:text-slate-300">
                      <Sparkles className="h-2.5 w-2.5" />+{stats.customCount}
                    </span>
                  )}
                </div>

                {/* 书名与简介 */}
                <h3 className="mt-2.5 pr-8 text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {book.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {book.description}
                </p>
              </div>

              {/* 底部柔光进度条 */}
              <div className="relative z-10 mt-4 space-y-1.5">
                <div className="flex items-baseline justify-between text-[11px]">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    掌握{' '}
                    <strong className="font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {stats.known}
                    </strong>
                    <span className="text-slate-400">/{stats.total}</span>
                  </span>
                  <span className={`text-xs font-extrabold tabular-nums ${skin.accent}`}>
                    {stats.percent}%
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-white/85 p-[2px] shadow-inner dark:bg-slate-900/60">
                  <motion.div
                    initial={false}
                    animate={{ width: `${Math.max(stats.percent, stats.known > 0 ? 6 : 0)}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    className={`h-full rounded-full ${skin.progress}`}
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-0.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                  <span>未学 {stats.fresh}</span>
                  <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                  <span className="text-amber-600/90 dark:text-amber-400">
                    模糊 {stats.fuzzy}
                  </span>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
