import { useEffect, useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { BookOpen, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { WordBook, WordItem, WordStatus } from '../../../types';
import { playSound } from '../../../utils/feedback';
import { getBookCoverSkin, WORD_DISPLAY_FONT } from '../theme';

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
  onSelectBook: (book: WordBook) => void;
  onPreviewBook: (book: WordBook) => void;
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

const CARD_VARIANTS = {
  enter: (direction: number) => ({
    x: direction > 0 ? 72 : -72,
    opacity: 0,
    scale: 0.96,
    rotate: direction > 0 ? 2 : -2,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    rotate: 0,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -72 : 72,
    opacity: 0,
    scale: 0.95,
    rotate: direction > 0 ? -2.5 : 2.5,
  }),
};

export default function BookShelf({
  books,
  words,
  wordStatus,
  currentBookId,
  onSelectBook,
  onPreviewBook,
}: BookShelfProps) {
  const initialIndex = Math.max(
    0,
    books.findIndex((b) => b.id === currentBookId),
  );
  const [[pageIndex, direction], setPage] = useState<[number, number]>([
    initialIndex,
    0,
  ]);

  // 外部切换词书时同步翻到对应卡片
  useEffect(() => {
    const idx = books.findIndex((b) => b.id === currentBookId);
    if (idx !== -1 && idx !== pageIndex) {
      setPage([idx, idx > pageIndex ? 1 : -1]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBookId, books]);

  if (books.length === 0) return null;

  const safeIndex = ((pageIndex % books.length) + books.length) % books.length;
  const activeBook = books[safeIndex];
  const isCurrentBook = activeBook.id === currentBookId;
  const stats = computeBookStats(activeBook.id, words, wordStatus);
  const skin = getBookCoverSkin(activeBook.id);

  const paginate = (step: number) => {
    const nextIdx = (safeIndex + step + books.length) % books.length;
    setPage([nextIdx, step]);
    playSound('flip');
  };

  const jumpTo = (targetIdx: number) => {
    if (targetIdx === safeIndex) return;
    setPage([targetIdx, targetIdx > safeIndex ? 1 : -1]);
    playSound('flip');
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
  ) => {
    if (info.offset.x < -45 || info.velocity.x < -280) {
      paginate(1);
    } else if (info.offset.x > 45 || info.velocity.x > 280) {
      paginate(-1);
    }
  };

  return (
    <section aria-label="词书翻页选择" className="space-y-2.5">
      {/* 区块标题 + 翻页指示与左右切换按钮 */}
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            我的词书
          </h2>
          <span
            style={{ fontFamily: WORD_DISPLAY_FONT }}
            className="text-xs font-bold tabular-nums text-slate-400 dark:text-slate-500"
          >
            {safeIndex + 1} / {books.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            左右滑翻页
          </span>
          <button
            type="button"
            aria-label="上一本词书"
            onClick={() => paginate(-1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="下一本词书"
            onClick={() => paginate(1)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 卡片翻页容器（底部垫一张柔和叠层卡暗示可翻页） */}
      <div className="relative pb-2">
        {/* 底层叠卡视觉暗示 */}
        {books.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 bottom-0 top-2.5 rounded-2xl border border-slate-200/80 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40"
          />
        )}

        <div className="relative overflow-hidden rounded-2xl">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={activeBook.id}
              custom={direction}
              variants={CARD_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.22}
              onDragEnd={handleDragEnd}
              className={`relative cursor-grab select-none rounded-2xl border p-4 active:cursor-grabbing ${
                isCurrentBook
                  ? `${skin.activeSurface} ${skin.activeBorder}`
                  : 'border-slate-200/90 bg-white shadow-sm dark:border-slate-700/80 dark:bg-slate-800/90'
              }`}
            >
              {/* 顶行：词书标签 + 当前在学标记 */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${skin.tag}`}
                  >
                    {activeBook.tag}
                  </span>
                  {stats.customCount > 0 && (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-700/80 dark:text-slate-300">
                      自建 +{stats.customCount}
                    </span>
                  )}
                </div>

                {isCurrentBook ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${skin.activeBadge}`}
                  >
                    <Check className="h-3 w-3 stroke-[2.6]" />
                    当前在学
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    预览词书
                  </span>
                )}
              </div>

              {/* 中部：大号词书名 + 醒目掌握率百分比 */}
              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-[22px] font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white">
                    {activeBook.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {activeBook.description}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <div
                    style={{ fontFamily: WORD_DISPLAY_FONT }}
                    className={`text-[24px] font-extrabold tabular-nums leading-none ${
                      isCurrentBook
                        ? skin.accent
                        : 'text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {stats.percent}%
                  </div>
                  <div className="mt-1 text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                    掌握 {stats.known}/{stats.total}
                  </div>
                </div>
              </div>

              {/* 进度条 */}
              <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-sm bg-slate-200/80 dark:bg-slate-700/80">
                <motion.div
                  initial={false}
                  animate={{ width: `${stats.percent}%` }}
                  transition={{ type: 'spring', stiffness: 240, damping: 26 }}
                  className={`h-full rounded-sm ${skin.progress}`}
                />
              </div>

              {/* 底行：词书状态计数 + 预览词本 / 切换操作 */}
              <div className="mt-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>未学 {stats.fresh}</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    模糊 {stats.fuzzy}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPreviewBook(activeBook)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    预览词本
                  </button>

                  {!isCurrentBook && (
                    <button
                      type="button"
                      onClick={() => onSelectBook(activeBook)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-[0.97] ${skin.activeBadge}`}
                    >
                      切换学习
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* 底部极简页码指示条（点击可直达指定词书） */}
      <div className="flex items-center justify-center gap-1.5">
        {books.map((b, idx) => {
          const active = idx === safeIndex;
          return (
            <button
              key={b.id}
              type="button"
              aria-label={`查看 ${b.name}`}
              onClick={() => jumpTo(idx)}
              className={`h-1.5 rounded-sm transition-all ${
                active
                  ? `w-6 ${skin.progress}`
                  : 'w-2 bg-slate-300/80 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-600'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
