import { BookOpen, Volume2 } from 'lucide-react';
import { getLocalDateKey, useWordStore } from '../../store/useWordStore';
import { playSound, speakWord, triggerVibrate } from '../../utils/feedback';

export default function LearnPage() {
  const books = useWordStore((s) => s.books);
  const words = useWordStore((s) => s.words);
  const currentBookId = useWordStore((s) => s.currentBookId);
  const studyLogs = useWordStore((s) => s.studyLogs);
  const dailyGoal = useWordStore((s) => s.settings.dailyGoal);

  const currentBook = books.find((b) => b.id === currentBookId);
  const bookWords = words.filter((w) => w.bookId === currentBookId);
  const todayLearned = studyLogs[getLocalDateKey(0)]?.learned ?? 0;
  const sampleWord = bookWords[0];

  const handlePreviewFeedback = () => {
    if (sampleWord) speakWord(sampleWord.word);
    playSound('flip');
    triggerVibrate(15);
  };

  return (
    <div className="space-y-4 px-4 pt-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300">
          <BookOpen className="h-3.5 w-3.5" />
          成员 A · 独占目录 src/pages/learn/
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">背词学习页（占位）</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          请在此目录实现卡片翻面记忆、认识/模糊/忘记标记、语音跟读与每日目标进度条。
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-900/70">
          <div>
            <div className="text-slate-400">当前词书</div>
            <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
              {currentBook?.name ?? '-'}（{bookWords.length} 词）
            </div>
          </div>
          <div>
            <div className="text-slate-400">今日进度</div>
            <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
              {todayLearned} / {dailyGoal} 词
            </div>
          </div>
        </div>

        {sampleWord && (
          <button
            type="button"
            onClick={handlePreviewFeedback}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition active:scale-[0.98] dark:border-slate-700 dark:text-slate-200"
          >
            <Volume2 className="h-4 w-4" />
            测试底座发音与震动（{sampleWord.word}）
          </button>
        )}
      </div>
    </div>
  );
}
