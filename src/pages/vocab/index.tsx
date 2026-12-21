import { Library } from 'lucide-react';
import { useWordStore } from '../../store/useWordStore';

export default function VocabPage() {
  const books = useWordStore((s) => s.books);
  const words = useWordStore((s) => s.words);
  const favorites = useWordStore((s) => s.favorites);
  const wrongWords = useWordStore((s) => s.wrongWords);

  return (
    <div className="space-y-4 px-4 pt-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <Library className="h-3.5 w-3.5" />
          成员 C · 独占目录 src/pages/vocab/
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">词库管理页（占位）</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          请在此目录实现词书切换、搜索筛选、收藏夹/错题本管理以及自定义单词录入弹窗。
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-900/70">
          <div>
            <div className="text-slate-400">词书 / 词汇</div>
            <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
              {books.length} 本 / {words.length} 词
            </div>
          </div>
          <div>
            <div className="text-slate-400">收藏词</div>
            <div className="mt-0.5 font-semibold text-amber-600 dark:text-amber-400">
              {favorites.length}
            </div>
          </div>
          <div>
            <div className="text-slate-400">错题本</div>
            <div className="mt-0.5 font-semibold text-rose-600 dark:text-rose-400">
              {wrongWords.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
