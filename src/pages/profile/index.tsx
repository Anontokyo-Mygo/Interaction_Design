import { BarChart3 } from 'lucide-react';
import { useWordStore } from '../../store/useWordStore';

export default function ProfilePage() {
  const studyLogs = useWordStore((s) => s.studyLogs);
  const wordStatus = useWordStore((s) => s.wordStatus);
  const settings = useWordStore((s) => s.settings);

  const knownCount = Object.values(wordStatus).filter((v) => v === 'known').length;
  const activeDays = Object.keys(studyLogs).length;

  return (
    <div className="space-y-4 px-4 pt-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
          <BarChart3 className="h-3.5 w-3.5" />
          成员 D · 独占目录 src/pages/profile/
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">统计与设置页（占位）</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          请在此目录实现学习热力图/趋势图、已掌握统计、每日目标、主题切换（indigo / emerald /
          dark）与音效震动开关。
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-900/70">
          <div>
            <div className="text-slate-400">打卡天数</div>
            <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
              {activeDays} 天
            </div>
          </div>
          <div>
            <div className="text-slate-400">已掌握</div>
            <div className="mt-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
              {knownCount} 词
            </div>
          </div>
          <div>
            <div className="text-slate-400">当前主题</div>
            <div className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
              {settings.theme}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
