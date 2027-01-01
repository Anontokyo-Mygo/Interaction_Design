import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Star, X } from 'lucide-react';
import type { NewCustomWordInput, WordBook, WordItem } from '../../../types';
import {
  getBookCoverSkin,
  VOCAB_FONT_STACK,
  WORD_DISPLAY_FONT,
  type ThemePalette,
} from '../theme';

interface AddWordModalProps {
  open: boolean;
  books: WordBook[];
  existingWords: WordItem[];
  defaultBookId: string;
  initialWord?: string;
  palette: ThemePalette;
  onClose: () => void;
  onSubmit: (input: NewCustomWordInput, alsoFavorite: boolean) => void;
}

const POS_PRESETS = ['n.', 'v.', 'adj.', 'adv.', 'n./v.', 'phr.'];

export default function AddWordModal({
  open,
  books,
  existingWords,
  defaultBookId,
  initialWord = '',
  palette,
  onClose,
  onSubmit,
}: AddWordModalProps) {
  const [bookId, setBookId] = useState(defaultBookId);
  const [word, setWord] = useState(initialWord);
  const [phonetic, setPhonetic] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('n.');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [exampleCn, setExampleCn] = useState('');
  const [alsoFavorite, setAlsoFavorite] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setBookId(defaultBookId);
    setWord(initialWord);
    setPhonetic('');
    setPartOfSpeech('n.');
    setMeaning('');
    setExample('');
    setExampleCn('');
    setAlsoFavorite(true);
    setErrorMsg('');
  }, [open, defaultBookId, initialWord]);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  const duplicateWord = useMemo(() => {
    const normalized = word.trim().toLowerCase();
    if (!normalized) return null;
    return existingWords.find((w) => w.word.toLowerCase() === normalized) ?? null;
  }, [word, existingWords]);

  const selectedBook = books.find((b) => b.id === bookId) ?? books[0];
  const selectedSkin = getBookCoverSkin(bookId);

  const previewPhonetic = phonetic.trim()
    ? phonetic.trim().startsWith('/')
      ? phonetic.trim()
      : `/${phonetic.trim().replace(/^\/|\/$/g, '')}/`
    : '/.../';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWord = word.trim();
    const cleanMeaning = meaning.trim();

    if (!cleanWord) {
      setErrorMsg('请输入英文单词或短语');
      return;
    }
    if (!cleanMeaning) {
      setErrorMsg('请输入中文释义');
      return;
    }

    const formattedPhonetic = phonetic.trim()
      ? phonetic.trim().startsWith('/')
        ? phonetic.trim()
        : `/${phonetic.trim().replace(/^\/|\/$/g, '')}/`
      : '';

    onSubmit(
      {
        bookId,
        word: cleanWord,
        phonetic: formattedPhonetic,
        partOfSpeech: partOfSpeech.trim() || 'n.',
        meaning: cleanMeaning,
        example: example.trim(),
        exampleCn: exampleCn.trim(),
      },
      alsoFavorite,
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-word-modal-title"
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
            className="relative z-10 flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            {/* 标题栏 */}
            <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div>
                <h2
                  id="add-word-modal-title"
                  className="text-lg font-bold tracking-tight text-slate-900 dark:text-white"
                >
                  录入自定义生词
                </h2>
                <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                  输入后实时预览词卡，保存即同步至背词与测验
                </p>
              </div>

              <button
                type="button"
                aria-label="关闭弹窗"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200 active:scale-95 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
            >
              {/* 实时词卡预览（无左侧竖条，字号与列表词卡一致） */}
              <div
                className={`rounded-xl border p-3.5 transition-colors ${selectedSkin.activeSurface} border-slate-200/80 dark:border-slate-700`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span
                        style={{ fontFamily: WORD_DISPLAY_FONT }}
                        className="truncate text-[20px] font-extrabold tracking-[-0.02em] text-slate-900 dark:text-white"
                      >
                        {word.trim() || 'serendipity'}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {previewPhonetic}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="rounded-md bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold italic text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {partOfSpeech.trim() || 'n.'}
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${selectedSkin.tag}`}
                      >
                        {selectedBook?.name}
                      </span>
                    </div>
                  </div>
                  <Star
                    className={`mt-1 h-4 w-4 shrink-0 transition ${
                      alsoFavorite
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </div>
                <p className="mt-2 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                  {meaning.trim() || '不期而遇的美好；机缘巧合'}
                </p>
              </div>

              {/* 归属词书 */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  归属词书
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {books.map((b) => {
                    const selected = b.id === bookId;
                    const skin = getBookCoverSkin(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBookId(b.id)}
                        className={`rounded-xl border px-2 py-2 text-xs font-semibold transition active:scale-[0.98] ${
                          selected
                            ? `${skin.activeSurface} ${skin.activeBorder} ${skin.accent}`
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {b.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 英文单词 + 音标 */}
              <div className="grid grid-cols-5 gap-2.5">
                <div className="col-span-3 space-y-1.5">
                  <label
                    htmlFor="vocab-input-word"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    英文单词 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="vocab-input-word"
                    type="text"
                    autoFocus
                    placeholder="如 serendipity"
                    value={word}
                    onChange={(e) => {
                      setWord(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                  />
                </div>

                <div className="col-span-2 space-y-1.5">
                  <label
                    htmlFor="vocab-input-phonetic"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    音标
                  </label>
                  <input
                    id="vocab-input-phonetic"
                    type="text"
                    placeholder="/.../"
                    value={phonetic}
                    onChange={(e) => setPhonetic(e.target.value)}
                    className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                  />
                </div>
              </div>

              {duplicateWord && (
                <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    词库中已有「{duplicateWord.word}」（{duplicateWord.meaning}），仍可补充新释义。
                  </span>
                </div>
              )}

              {/* 词性选择 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="vocab-input-pos"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  词性
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {POS_PRESETS.map((pos) => {
                    const selected = partOfSpeech === pos;
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setPartOfSpeech(pos)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold italic transition active:scale-95 ${
                          selected
                            ? palette.chipActive
                            : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {pos}
                      </button>
                    );
                  })}
                  <input
                    id="vocab-input-pos"
                    type="text"
                    value={partOfSpeech}
                    onChange={(e) => setPartOfSpeech(e.target.value)}
                    placeholder="自填"
                    className={`w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-center text-xs font-medium text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 ${palette.inputFocus}`}
                  />
                </div>
              </div>

              {/* 中文释义 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="vocab-input-meaning"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  中文释义 <span className="text-rose-500">*</span>
                </label>
                <input
                  id="vocab-input-meaning"
                  type="text"
                  placeholder="如 不期而遇的美好；机缘巧合"
                  value={meaning}
                  onChange={(e) => {
                    setMeaning(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                />
              </div>

              {/* 双语例句 */}
              <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  语境例句（选填）
                </div>
                <textarea
                  rows={2}
                  placeholder="英文例句，如 Finding that quiet bookshop was pure serendipity."
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  className={`w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                />
                <input
                  type="text"
                  placeholder="中文翻译（选填）"
                  value={exampleCn}
                  onChange={(e) => setExampleCn(e.target.value)}
                  className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${palette.inputFocus}`}
                />
              </div>

              {/* 同时加入收藏开关 */}
              <button
                type="button"
                onClick={() => setAlsoFavorite((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-left transition active:scale-[0.99] dark:border-slate-800 dark:bg-slate-800/60"
              >
                <div className="flex items-center gap-2.5">
                  <Star
                    className={`h-4 w-4 ${
                      alsoFavorite
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <div>
                    <div className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                      同时加入收藏生词本
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500">
                      便于在收藏页集中复习
                    </div>
                  </div>
                </div>
                <span
                  className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                    alsoFavorite
                      ? 'justify-end bg-amber-500'
                      : 'justify-start bg-slate-300 dark:bg-slate-600'
                  }`}
                >
                  <span className="h-4 w-4 rounded-full bg-white shadow-sm" />
                </span>
              </button>

              {errorMsg && (
                <div className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* 底部主次分明的操作栏 */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className={`flex-[1.6] rounded-xl py-2.5 text-sm font-semibold transition active:scale-[0.98] ${palette.primaryBtn}`}
                >
                  保存生词
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
