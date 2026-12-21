import { Sparkles } from 'lucide-react';
import { getLocalDateKey, useWordStore } from '../../store/useWordStore';

export default function QuizPage() {
  const words = useWordStore((s) => s.words);
  const wrongWords = useWordStore((s) => s.wrongWords);
  const todayLog = useWordStore((s) => s.studyLogs[getLocalDateKey(0)]);

  return (
    <div className="space-y-4 px-4 pt-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          成员 B · 独占目录 src/pages/quiz/
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">互动测验页（占位）</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          请在此目录实现四选一/拼写/听音测验、连击动画、通关彩带（canvas-confetti）及错题专练。
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-900/70">
          <div>
            <div className="text-slate-400">题库总数</div>
            <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
              {words.length}
            </div>
          </div>
          <div>
            <div className="text-slate-400">待攻克错题</div>
            <div className="mt-0.5 font-semibold text-rose-600 dark:text-rose-400">
              {wrongWords.length}
            </div>
          </div>
          <div>
            <div className="text-slate-400">今日测验</div>
            <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
              {todayLog ? `${todayLog.quizCorrect}/${todayLog.quizTotal}` : '0/0'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
