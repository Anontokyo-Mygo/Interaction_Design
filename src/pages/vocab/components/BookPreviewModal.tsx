import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Search,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import type { WordBook, WordItem, WordStatus } from '../../../types';
import { playSound, speakWord } from '../../../utils/feedback';
import {
  getBookCoverSkin,
  VOCAB_FONT_STACK,
  WORD_DISPLAY_FONT,
  WORD_STATUS_META,
  type ThemePalette,
} from '../theme';

interface BookPreviewModalProps {
  book: WordBook | null;
  words: WordItem[];
  wordStatus: Record<string, WordStatus>;
  favoriteSet: Set<string>;
  isCurrentBook: boolean;
  palette: ThemePalette;
  onClose: () => void;
  onSelectBook: (book: WordBook) => void;
  onToggleFavorite: (wordId: string) => void;
}

export default function BookPreviewModal({
  book,
  words,
  wordStatus,
  favoriteSet,
  isCurrentBook,
  palette,
  onClose,
  onSelectBook,
  onToggleFavorite,
}: BookPreviewModalProps) {
  const [query, setQuery] = useState('');
  const [hideMeaning, setHideMeaning] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!book) return;
    setQuery('');
    setHideMeaning(false);
    setExpandedId(null);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [book, onClose]);

  const bookWords = useMemo(() => {
    if (!book) return [];
    return words.filter((w) => w.bookId === book.id);
  }, [book, words]);

  const stats = useMemo(() => {
    let known = 0;
    let fuzzy = 0;
    for (const item of bookWords) {
      const st = wordStatus[item.id] ?? 'new';
      if (st === 'known') known += 1;
      else if (st === 'fuzzy') fuzzy += 1;
    }
    const total = bookWords.length;
    const fresh = Math.max(0, total - known - fuzzy);
    const percent = total > 0 ? Math.round((known / total) * 100) : 0;
    return { total, known, fuzzy, fresh, percent };
  }, [bookWords, wordStatus]);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bookWords;
    return bookWords.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.phonetic.toLowerCase().includes(q),
    );
  }, [bookWords, query]);

  const skin = book ? getBookCoverSkin(book.id) : getBookCoverSkin('cet4');

  return (
    <AnimatePresence>
      {book && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-preview-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
          />

          <motion.div
            style={{ fontFamily: VOCAB_FONT_STACK }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 flex h-[84vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            {/* 头部：词书信息与掌握分布 */}
            <div
              className={`border-b border-slate-200/80 px-5 pb-4 pt-4 dark:border-slate-800 ${skin.activeSurface}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${skin.tag}`}
                    >
                      {book.tag}
                    </span>
                    {isCurrentBook && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${skin.activeBadge}`}
                      >
                        <Check className="h-3 w-3 stroke-[2.6]" />
                        当前在学
                      </span>
                    )}
                  </div>

                  <h2
                    id="book-preview-modal-title"
                    className="mt-2 text-[22px] font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white"
                  >
                    {book.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {book.description}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="关闭词本预览"
                  onClick={onClose}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/80 text-slate-500 transition hover:bg-white active:scale-95 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 词书统计条 */}
              <div className="mt-3.5 grid grid-cols-4 gap-2 rounded-xl border border-slate-200/70 bg-white/85 px-3 py-2.5 dark:border-slate-700/70 dark:bg-slate-800/75">
                <div>
                  <div
                    style={{ fontFamily: WORD_DISPLAY_FONT }}
                    className="text-base font-extrabold tabular-nums leading-none text-slate-900 dark:text-white"
                  >
                    {stats.total}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    总词数
                  </div>
                </div>
                <div>
                  <div
                    style={{ fontFamily: WORD_DISPLAY_FONT }}
                    className="text-base font-extrabold tabular-nums leading-none text-emerald-600 dark:text-emerald-400"
                  >
                    {stats.known}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    已掌握
                  </div>
                </div>
                <div>
                  <div
                    style={{ fontFamily: WORD_DISPLAY_FONT }}
                    className="text-base font-extrabold tabular-nums leading-none text-amber-600 dark:text-amber-400"
                  >
                    {stats.fuzzy}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    模糊
                  </div>
                </div>
                <div>
                  <div
                    style={{ fontFamily: WORD_DISPLAY_FONT }}
                    className="text-base font-extrabold tabular-nums leading-none text-sky-600 dark:text-sky-400"
                  >
                    {stats.fresh}
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    未学
                  </div>
                </div>
              </div>
            </div>

            {/* 词本内检索与难度自测条 */}
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3 dark:border-slate-800">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`在「${book.name}」中检索词条`}
                  className={`w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-7 text-xs font-medium text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white ${palette.inputFocus}`}
                />
                {query && (
                  <button
                    type="button"
                    aria-label="清空检索"
                    onClick={() => setQuery('')}
                    className="absolute right-2 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setHideMeaning((v) => !v);
                  playSound('flip');
                }}
                className={`inline-flex h-[34px] shrink-0 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition active:scale-[0.97] ${
                  hideMeaning
                    ? palette.chipActive
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {hideMeaning ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                <span>测难度</span>
              </button>
            </div>

            {/* 词表内容滚动区 */}
            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto px-5 dark:divide-slate-800">
              {filteredWords.length > 0 ? (
                filteredWords.map((item, idx) => {
                  const status = wordStatus[item.id] ?? 'new';
                  const statusMeta = WORD_STATUS_META[status];
                  const isFav = favoriteSet.has(item.id);
                  const isOpen = expandedId === item.id;

                  return (
                    <div key={item.id} className="py-3">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          setExpandedId((prev) =>
                            prev === item.id ? null : item.id,
                          )
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExpandedId((prev) =>
                              prev === item.id ? null : item.id,
                            );
                          }
                        }}
                        className="cursor-pointer select-none"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 flex-1 items-baseline gap-2.5">
                            <span
                              style={{ fontFamily: WORD_DISPLAY_FONT }}
                              className="w-5 shrink-0 text-[11px] font-bold tabular-nums text-slate-400 dark:text-slate-500"
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                <span
                                  style={{ fontFamily: WORD_DISPLAY_FONT }}
                                  className="text-[17px] font-extrabold tracking-[-0.015em] text-slate-900 dark:text-white"
                                >
                                  {item.word}
                                </span>
                                {item.phonetic && (
                                  <span className="font-mono text-[11px] text-slate-400">
                                    {item.phonetic}
                                  </span>
                                )}
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold italic text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                  {item.partOfSpeech}
                                </span>
                                <span
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                                >
                                  {statusMeta.label}
                                </span>
                                {item.isCustom && (
                                  <span
                                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${palette.softBadge}`}
                                  >
                                    自建
                                  </span>
                                )}
                              </div>

                              <p
                                className={`mt-1.5 text-[13.5px] font-medium leading-snug text-slate-700 transition dark:text-slate-200 ${
                                  hideMeaning && !isOpen
                                    ? 'select-none blur-[4px] opacity-40'
                                    : ''
                                }`}
                              >
                                {item.meaning}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              aria-label={`朗读 ${item.word}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                speakWord(item.word);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={isFav ? '取消收藏' : '加入收藏'}
                              onClick={(e) => {
                                e.stopPropagation();
                                playSound('flip');
                                onToggleFavorite(item.id);
                              }}
                              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                                isFav
                                  ? 'text-amber-500'
                                  : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  isFav ? 'fill-current' : ''
                                }`}
                              />
                            </button>
                            <span
                              className={`flex h-7 w-5 items-center justify-center text-slate-300 transition-transform dark:text-slate-600 ${
                                isOpen ? 'rotate-180 text-slate-500' : ''
                              }`}
                            >
                              <ChevronDown className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 展开查看该词例句 */}
                      <AnimatePresence initial={false}>
                        {isOpen && (item.example || item.exampleCn) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.16 }}
                            className="overflow-hidden"
                          >
                            <div className="ml-7 mt-2.5 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/70">
                              {item.example && (
                                <p className="text-xs font-medium leading-relaxed text-slate-800 dark:text-slate-100">
                                  {item.example}
                                </p>
                              )}
                              {item.exampleCn && (
                                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                  {item.exampleCn}
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center text-xs text-slate-400 dark:text-slate-500">
                  词本内未找到与「{query.trim()}」匹配的单词
                </div>
              )}
            </div>

            {/* 底部固定操作栏 */}
            <div className="flex items-center gap-2.5 border-t border-slate-100 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                关闭
              </button>

              {!isCurrentBook && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectBook(book);
                    onClose();
                  }}
                  className={`flex-[1.7] rounded-xl py-2.5 text-sm font-bold transition active:scale-[0.98] ${skin.activeBadge}`}
                >
                  切换并学习「{book.name}」
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
