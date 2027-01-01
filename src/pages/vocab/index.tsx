import { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  CircleDashed,
  Eye,
  EyeOff,
  Flame,
  Globe,
  Layers,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useWordStore } from '../../store/useWordStore';
import type { NewCustomWordInput, WordBook, WordStatus } from '../../types';
import { playSound } from '../../utils/feedback';
import AddWordModal from './components/AddWordModal';
import BookPreviewModal from './components/BookPreviewModal';
import BookShelf from './components/BookShelf';
import VocabHero from './components/VocabHero';
import WordCard from './components/WordCard';
import {
  VOCAB_FONT_STACK,
  VOCAB_THEME_MAP,
  type StatusFilter,
  type VocabCollectionTab,
} from './theme';

type SortMode = 'default' | 'alpha' | 'priority';

const STATUS_FILTER_OPTIONS: {
  value: StatusFilter;
  label: string;
  icon: typeof Layers;
  idleClass: string;
  activeClass: string;
  countIdleClass: string;
}[] = [
  {
    value: 'all',
    label: '全部',
    icon: Layers,
    idleClass:
      'border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200',
    activeClass:
      'border-slate-900 bg-slate-900 text-white shadow-sm dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900',
    countIdleClass: 'text-slate-400 dark:text-slate-400',
  },
  {
    value: 'new',
    label: '未学',
    icon: CircleDashed,
    idleClass:
      'border-sky-200/80 bg-sky-50/70 text-sky-700 hover:bg-sky-50 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
    activeClass:
      'border-sky-600 bg-sky-600 text-white shadow-sm shadow-sky-600/20 dark:border-sky-500 dark:bg-sky-500',
    countIdleClass: 'text-sky-600/80 dark:text-sky-300/80',
  },
  {
    value: 'fuzzy',
    label: '模糊',
    icon: AlertCircle,
    idleClass:
      'border-amber-200/90 bg-amber-50/80 text-amber-700 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    activeClass:
      'border-amber-500 bg-amber-500 text-white shadow-sm shadow-amber-500/25',
    countIdleClass: 'text-amber-600/80 dark:text-amber-300/80',
  },
  {
    value: 'known',
    label: '已掌握',
    icon: CheckCircle2,
    idleClass:
      'border-emerald-200/90 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
    activeClass:
      'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-500',
    countIdleClass: 'text-emerald-600/80 dark:text-emerald-300/80',
  },
];

const SORT_LABELS: Record<SortMode, string> = {
  default: '默认',
  alpha: 'A-Z',
  priority: '生词优先',
};

const STATUS_PRIORITY: Record<WordStatus, number> = {
  fuzzy: 0,
  new: 1,
  known: 2,
};

function fireMiniSparkle() {
  try {
    confetti({
      particleCount: 22,
      spread: 50,
      startVelocity: 22,
      scalar: 0.72,
      ticks: 100,
      origin: { x: 0.5, y: 0.72 },
      colors: ['#34d399', '#38bdf8', '#818cf8', '#fbbf24'],
      disableForReducedMotion: true,
    });
  } catch {
    // 忽略无 canvas 环境异常
  }
}

export default function VocabPage() {
  const books = useWordStore((s) => s.books);
  const words = useWordStore((s) => s.words);
  const currentBookId = useWordStore((s) => s.currentBookId);
  const wordStatus = useWordStore((s) => s.wordStatus);
  const favorites = useWordStore((s) => s.favorites);
  const wrongWords = useWordStore((s) => s.wrongWords);
  const theme = useWordStore((s) => s.settings.theme);

  const setCurrentBook = useWordStore((s) => s.setCurrentBook);
  const markWord = useWordStore((s) => s.markWord);
  const toggleFavorite = useWordStore((s) => s.toggleFavorite);
  const removeWrongWord = useWordStore((s) => s.removeWrongWord);
  const addCustomWord = useWordStore((s) => s.addCustomWord);

  const [activeTab, setActiveTab] = useState<VocabCollectionTab>('book');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchAllBooks, setSearchAllBooks] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [hideMeaning, setHideMeaning] = useState(false);
  const [expandedWordId, setExpandedWordId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitialWord, setModalInitialWord] = useState('');
  const [previewBook, setPreviewBook] = useState<WordBook | null>(null);
  const [highlightedWordId, setHighlightedWordId] = useState<string | null>(
    null,
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const listSectionRef = useRef<HTMLElement | null>(null);

  const palette = VOCAB_THEME_MAP[theme];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const wrongSet = useMemo(() => new Set(wrongWords), [wrongWords]);
  const bookNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of books) {
      map[b.id] = b.name;
    }
    return map;
  }, [books]);

  const currentBook = useMemo(
    () => books.find((b) => b.id === currentBookId) ?? books[0],
    [books, currentBookId],
  );

  const globalStats = useMemo(() => {
    let known = 0;
    for (const w of words) {
      if (wordStatus[w.id] === 'known') known += 1;
    }
    return {
      total: words.length,
      known,
    };
  }, [words, wordStatus]);

  const collectionBuckets = useMemo(() => {
    const bookWords = words.filter((w) => w.bookId === currentBookId);
    const favWords = words.filter((w) => favoriteSet.has(w.id));
    const wrongList = words.filter((w) => wrongSet.has(w.id));
    const customList = words.filter((w) => Boolean(w.isCustom));

    return {
      book: bookWords,
      favorites: favWords,
      wrong: wrongList,
      custom: customList,
    };
  }, [words, currentBookId, favoriteSet, wrongSet]);

  const activeBaseWords = useMemo(() => {
    if (activeTab === 'book' && searchAllBooks && searchQuery.trim()) {
      return words;
    }
    return collectionBuckets[activeTab];
  }, [activeTab, searchAllBooks, searchQuery, words, collectionBuckets]);

  const queryMatchedWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeBaseWords;
    return activeBaseWords.filter(
      (item) =>
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.phonetic.toLowerCase().includes(q) ||
        item.partOfSpeech.toLowerCase().includes(q),
    );
  }, [activeBaseWords, searchQuery]);

  const otherBooksMatchCount = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (activeTab !== 'book' || searchAllBooks || !q) return 0;
    return words.filter(
      (item) =>
        item.bookId !== currentBookId &&
        (item.word.toLowerCase().includes(q) ||
          item.meaning.toLowerCase().includes(q) ||
          item.phonetic.toLowerCase().includes(q)),
    ).length;
  }, [activeTab, searchAllBooks, searchQuery, words, currentBookId]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: queryMatchedWords.length,
      new: 0,
      fuzzy: 0,
      known: 0,
    };
    for (const item of queryMatchedWords) {
      const st = wordStatus[item.id] ?? 'new';
      counts[st] += 1;
    }
    return counts;
  }, [queryMatchedWords, wordStatus]);

  const visibleWords = useMemo(() => {
    const filtered =
      statusFilter === 'all'
        ? queryMatchedWords
        : queryMatchedWords.filter(
            (item) => (wordStatus[item.id] ?? 'new') === statusFilter,
          );

    if (sortMode === 'default') return filtered;

    const cloned = [...filtered];
    if (sortMode === 'alpha') {
      cloned.sort((a, b) => a.word.localeCompare(b.word));
    } else if (sortMode === 'priority') {
      cloned.sort((a, b) => {
        const pa = STATUS_PRIORITY[wordStatus[a.id] ?? 'new'];
        const pb = STATUS_PRIORITY[wordStatus[b.id] ?? 'new'];
        if (pa !== pb) return pa - pb;
        return a.word.localeCompare(b.word);
      });
    }
    return cloned;
  }, [queryMatchedWords, statusFilter, sortMode, wordStatus]);

  const masteredWrongIds = useMemo(
    () =>
      collectionBuckets.wrong
        .filter((w) => wordStatus[w.id] === 'known')
        .map((w) => w.id),
    [collectionBuckets.wrong, wordStatus],
  );

  const handleSelectBook = (book: WordBook) => {
    if (book.id === currentBookId) {
      if (activeTab !== 'book') {
        setActiveTab('book');
        playSound('flip');
      }
      return;
    }
    setCurrentBook(book.id);
    setActiveTab('book');
    setSearchAllBooks(false);
    setExpandedWordId(null);
    playSound('flip');
    showToast(`已切换至「${book.name}」`);
  };

  const handleSwitchTab = (tab: VocabCollectionTab, shouldScroll = false) => {
    if (tab !== activeTab) {
      setActiveTab(tab);
      setStatusFilter('all');
      setSearchAllBooks(false);
      setExpandedWordId(null);
    }
    if (shouldScroll) {
      listSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const handleToggleFavorite = (wordId: string) => {
    const wasFav = favoriteSet.has(wordId);
    toggleFavorite(wordId);
    showToast(wasFav ? '已从收藏生词本移除' : '已加入收藏生词本');
  };

  const handleChangeStatus = (wordId: string, nextStatus: WordStatus) => {
    const prevStatus = wordStatus[wordId] ?? 'new';
    if (prevStatus === nextStatus) return;

    markWord(wordId, nextStatus);
    if (nextStatus === 'known') {
      playSound('success');
      showToast('已标记为「已掌握」');
    } else if (nextStatus === 'fuzzy') {
      playSound('error');
      showToast('已标记「模糊」，同步加入错题本');
    } else {
      playSound('flip');
      showToast('已重置为「未学」');
    }
  };

  const handleRemoveWrong = (wordId: string, alsoMarkKnown = false) => {
    if (alsoMarkKnown && wordStatus[wordId] !== 'known') {
      markWord(wordId, 'known');
    }
    removeWrongWord(wordId);
    playSound('success');
    if (alsoMarkKnown) {
      fireMiniSparkle();
      showToast('已攻克并移出错题本');
    } else {
      showToast('已从错题本移出');
    }
  };

  const handleClearMasteredWrong = () => {
    if (masteredWrongIds.length === 0) return;
    masteredWrongIds.forEach((id) => removeWrongWord(id));
    playSound('success');
    fireMiniSparkle();
    showToast(`已清理 ${masteredWrongIds.length} 个已掌握错题`);
  };

  const handleOpenAddModal = (prefillWord = '') => {
    setModalInitialWord(prefillWord);
    setModalOpen(true);
  };

  const handleCreateCustomWord = (
    input: NewCustomWordInput,
    alsoFavorite: boolean,
  ) => {
    const created = addCustomWord(input);
    if (alsoFavorite) {
      toggleFavorite(created.id);
    }

    setModalOpen(false);
    setSearchQuery('');
    setStatusFilter('all');
    setSearchAllBooks(false);

    if (created.bookId !== currentBookId && activeTab === 'book') {
      setCurrentBook(created.bookId);
    } else if (activeTab === 'wrong') {
      setActiveTab('custom');
    }

    setExpandedWordId(created.id);
    setHighlightedWordId(created.id);
    window.setTimeout(() => {
      setHighlightedWordId((prev) => (prev === created.id ? null : prev));
    }, 2600);

    playSound('success');
    showToast(`已录入生词「${created.word}」`);
  };

  const handleCycleSort = () => {
    const order: SortMode[] = ['default', 'alpha', 'priority'];
    const next = order[(order.indexOf(sortMode) + 1) % order.length];
    setSortMode(next);
  };

  const collectionTabs: {
    key: VocabCollectionTab;
    label: string;
    count: number;
    icon: typeof BookOpen;
    hotDot?: boolean;
  }[] = [
    {
      key: 'book',
      label: '词书',
      count: collectionBuckets.book.length,
      icon: BookOpen,
    },
    {
      key: 'favorites',
      label: '收藏',
      count: collectionBuckets.favorites.length,
      icon: Star,
    },
    {
      key: 'wrong',
      label: '错题',
      count: collectionBuckets.wrong.length,
      icon: Flame,
      hotDot: collectionBuckets.wrong.length > 0,
    },
    {
      key: 'custom',
      label: '自建',
      count: collectionBuckets.custom.length,
      icon: Sparkles,
    },
  ];

  const showBookBadgeOnCards =
    activeTab !== 'book' || (searchAllBooks && Boolean(searchQuery.trim()));

  return (
    <div
      style={{ fontFamily: VOCAB_FONT_STACK }}
      className="space-y-5 px-4 pt-5"
    >
      {/* 一、大字号主标题 + 进度概览 Hero */}
      <VocabHero
        totalWords={globalStats.total}
        knownWords={globalStats.known}
        favoriteCount={favorites.length}
        wrongCount={wrongWords.length}
        currentBookName={currentBook?.name ?? '四级高频'}
        palette={palette}
        onQuickJump={(tab) => handleSwitchTab(tab, true)}
      />

      {/* 二、我的词书翻页选择 */}
      <BookShelf
        books={books}
        words={words}
        wordStatus={wordStatus}
        currentBookId={currentBookId}
        onSelectBook={handleSelectBook}
        onPreviewBook={(book) => setPreviewBook(book)}
      />

      {/* 三、生词本分组与检索 */}
      <section
        ref={listSectionRef}
        aria-label="生词本分组与检索"
        className="space-y-3 scroll-mt-4"
      >
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            生词本
          </h2>
          <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
            共 {visibleWords.length} 词
          </span>
        </div>

        {/* 4 项分段导航（克制圆角，突出选中文字层级） */}
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-200/65 p-1 dark:bg-slate-800/90">
          {collectionTabs.map(({ key, label, count, hotDot }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSwitchTab(key)}
                className={`relative flex items-baseline justify-center gap-1 rounded-lg py-2 transition-colors ${
                  isActive
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="vocab-collection-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className={`absolute inset-0 rounded-lg ${palette.segmentActivePill}`}
                  />
                )}
                <span className="relative z-10 text-[13px] font-bold leading-none">
                  {label}
                </span>
                <span
                  className={`relative z-10 text-[11px] font-bold tabular-nums leading-none ${
                    isActive
                      ? 'opacity-80'
                      : hotDot
                        ? 'text-rose-500 dark:text-rose-400'
                        : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 搜索框 + 自查/排序工具栏（克制 rounded-xl，避免圆角滥用） */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === 'book'
                  ? `在「${currentBook?.name ?? '当前词书'}」中搜索`
                  : '搜索单词、释义或音标'
              }
              className={`w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm text-slate-900 outline-none transition placeholder:text-xs placeholder:text-slate-400 dark:border-slate-700/80 dark:bg-slate-800/85 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => {
                  setSearchQuery('');
                  setSearchAllBooks(false);
                }}
                className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md bg-slate-100 text-slate-500 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            title={hideMeaning ? '显示释义' : '遮挡释义自查'}
            onClick={() => {
              setHideMeaning((v) => !v);
              playSound('flip');
            }}
            className={`inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
              hideMeaning
                ? palette.chipActive
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-800/85 dark:text-slate-300'
            }`}
          >
            {hideMeaning ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span>自查</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            aria-label={`切换排序，当前：${SORT_LABELS[sortMode]}`}
            onClick={handleCycleSort}
            className={`inline-flex h-[42px] shrink-0 items-center gap-1 rounded-xl border px-2.5 text-xs font-medium transition ${
              sortMode !== 'default'
                ? `${palette.softBadge}`
                : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-800/85 dark:text-slate-300'
            }`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span className="hidden min-[380px]:inline">
              {SORT_LABELS[sortMode]}
            </span>
          </motion.button>
        </div>

        {/* 跨词书搜索提示 */}
        {otherBooksMatchCount > 0 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSearchAllBooks(true)}
            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-medium transition active:scale-[0.99] ${palette.softBadge}`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              其他词书还有 {otherBooksMatchCount} 个匹配词
            </span>
            <span className="font-semibold underline underline-offset-2">
              查全库
            </span>
          </motion.button>
        )}

        {searchAllBooks && searchQuery.trim() && activeTab === 'book' && (
          <div className="flex items-center justify-between rounded-xl bg-slate-100 px-3.5 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <span>正在全部词书中搜索</span>
            <button
              type="button"
              onClick={() => setSearchAllBooks(false)}
              className={`font-semibold ${palette.accentText}`}
            >
              仅看当前词书
            </button>
          </div>
        )}

        {/* 语义化 4 分类筛选按钮（各自拥有独立图标与语义配色，一眼可区分） */}
        <div className="space-y-2">
          <div className="grid grid-cols-4 gap-1.5">
            {STATUS_FILTER_OPTIONS.map((opt) => {
              const active = statusFilter === opt.value;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl border py-2 transition active:scale-[0.97] ${
                    active ? opt.activeClass : opt.idleClass
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-xs font-bold leading-none">
                      {opt.label}
                    </span>
                  </div>
                  <span
                    className={`mt-0.5 text-[11px] font-bold tabular-nums leading-none ${
                      active ? 'opacity-90' : opt.countIdleClass
                    }`}
                  >
                    {statusCounts[opt.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {activeTab === 'wrong' && masteredWrongIds.length > 0 && (
            <div className="flex justify-end">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleClearMasteredWrong}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                一键清理已掌握 ({masteredWrongIds.length})
              </motion.button>
            </div>
          )}
        </div>
      </section>

      {/* 四、词卡列表（底部留白避免末卡被悬浮按钮遮挡） */}
      <section aria-label="单词列表" className="space-y-2.5 pb-16">
        {visibleWords.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {visibleWords.map((item, idx) => (
              <WordCard
                key={item.id}
                item={item}
                index={idx}
                status={wordStatus[item.id] ?? 'new'}
                isFavorite={favoriteSet.has(item.id)}
                isWrong={wrongSet.has(item.id)}
                bookName={bookNameMap[item.bookId]}
                showBookBadge={showBookBadgeOnCards}
                hideMeaning={hideMeaning}
                isExpanded={expandedWordId === item.id}
                isHighlighted={highlightedWordId === item.id}
                palette={palette}
                onToggleExpand={(id) =>
                  setExpandedWordId((prev) => (prev === id ? null : id))
                }
                onToggleFavorite={handleToggleFavorite}
                onChangeStatus={handleChangeStatus}
                onRemoveWrong={handleRemoveWrong}
              />
            ))}
          </AnimatePresence>
        ) : (
          <EmptyState
            activeTab={activeTab}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            palette={palette}
            onClearFilters={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setSearchAllBooks(false);
            }}
            onGoToBook={() => {
              setActiveTab('book');
              setStatusFilter('all');
            }}
            onOpenAdd={(prefill) => handleOpenAddModal(prefill)}
          />
        )}
      </section>

      {/* 底部主操作悬浮按钮（克制 rounded-xl，避开底部 72px TabBar） */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 mx-auto flex max-w-md justify-end px-4">
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 450, damping: 26 }}
          onClick={() => handleOpenAddModal('')}
          className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-semibold transition ${palette.fabClass}`}
        >
          <Plus className="h-4 w-4 stroke-[2.4]" />
          <span>录入生词</span>
        </motion.button>
      </div>

      {/* 轻量 Toast 反馈 */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none fixed inset-x-0 bottom-32 z-40 mx-auto flex max-w-md justify-center px-4"
          >
            <div className="rounded-xl bg-slate-900/90 px-4 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md dark:bg-slate-100/95 dark:text-slate-900">
              {toastMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 自定义生词录入抽屉 */}
      <AddWordModal
        open={modalOpen}
        books={books}
        existingWords={words}
        defaultBookId={currentBookId}
        initialWord={modalInitialWord}
        palette={palette}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateCustomWord}
      />

      {/* 词本内容预览抽屉 */}
      <BookPreviewModal
        book={previewBook}
        words={words}
        wordStatus={wordStatus}
        favoriteSet={favoriteSet}
        isCurrentBook={previewBook?.id === currentBookId}
        palette={palette}
        onClose={() => setPreviewBook(null)}
        onSelectBook={handleSelectBook}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}

interface EmptyStateProps {
  activeTab: VocabCollectionTab;
  searchQuery: string;
  statusFilter: StatusFilter;
  palette: (typeof VOCAB_THEME_MAP)['indigo'];
  onClearFilters: () => void;
  onGoToBook: () => void;
  onOpenAdd: (prefill: string) => void;
}

function EmptyState({
  activeTab,
  searchQuery,
  statusFilter,
  palette,
  onClearFilters,
  onGoToBook,
  onOpenAdd,
}: EmptyStateProps) {
  const trimmedQuery = searchQuery.trim();
  const hasFilter = Boolean(trimmedQuery) || statusFilter !== 'all';

  if (hasFilter) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-800/60">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <Search className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-[15px] font-semibold text-slate-800 dark:text-slate-100">
          没有找到匹配的词条
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {trimmedQuery
            ? `暂未收录包含「${trimmedQuery}」的单词`
            : '当前记忆状态下暂无单词'}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onClearFilters}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            清空筛选
          </button>
          {trimmedQuery && (
            <button
              type="button"
              onClick={() => onOpenAdd(trimmedQuery)}
              className={`inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold transition active:scale-[0.98] ${palette.primaryBtn}`}
            >
              <Plus className="h-3.5 w-3.5" />
              收录「{trimmedQuery}」
            </button>
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'favorites') {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-800/60">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-300">
          <Star className="h-5 w-5 fill-current" />
        </div>
        <h3 className="mt-3 text-[15px] font-semibold text-slate-800 dark:text-slate-100">
          收藏生词本为空
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          在背词或浏览词书时点亮星标，即可将重点词汇集中到这里复习。
        </p>
        <button
          type="button"
          onClick={onGoToBook}
          className={`mt-4 rounded-xl px-4 py-2 text-xs font-semibold transition active:scale-[0.98] ${palette.primaryBtn}`}
        >
          查看当前词书
        </button>
      </div>
    );
  }

  if (activeTab === 'wrong') {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-800/60">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-[15px] font-semibold text-slate-800 dark:text-slate-100">
          错题本已清空
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          标记为「模糊」或测验答错的单词会自动汇总到这里。
        </p>
      </div>
    );
  }

  if (activeTab === 'custom') {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-800/60">
        <div
          className={`mx-auto flex h-11 w-11 items-center justify-center rounded-xl border ${palette.softBadge}`}
        >
          <Sparkles className="h-5 w-5" />
        </div>
        <h3 className="mt-3 text-[15px] font-semibold text-slate-800 dark:text-slate-100">
          还没有自定义生词
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          阅读论文、刷题或看英文文档遇到的生词，可以随时录入专属词库。
        </p>
        <button
          type="button"
          onClick={() => onOpenAdd('')}
          className={`mt-4 inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold transition active:scale-[0.98] ${palette.primaryBtn}`}
        >
          <Plus className="h-3.5 w-3.5" />
          录入第一个生词
        </button>
      </div>
    );
  }

  return null;
}
