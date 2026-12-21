import { useMemo } from 'react';
import confetti from 'canvas-confetti';
import { BarChart3 } from 'lucide-react';
import { getLocalDateKey, useWordStore } from '../../store/useWordStore';
import { playSound, triggerVibrate } from '../../utils/feedback';
import { ACCENTS } from './theme';
import {
  buildHeatmap,
  buildRecentDays,
  formatMonthDay,
  getMasterySummary,
  getOverallSummary,
  getStreak,
} from './utils/stats';
import OverviewCard from './components/OverviewCard';
import MasteryCard from './components/MasteryCard';
import TrendChart from './components/TrendChart';
import StudyHeatmap from './components/StudyHeatmap';
import SettingsPanel from './components/SettingsPanel';

export default function ProfilePage() {
  const words = useWordStore((s) => s.words);
  const wordStatus = useWordStore((s) => s.wordStatus);
  const favorites = useWordStore((s) => s.favorites);
  const wrongWords = useWordStore((s) => s.wrongWords);
  const studyLogs = useWordStore((s) => s.studyLogs);
  const settings = useWordStore((s) => s.settings);

  const theme = settings.theme;
  const accent = ACCENTS[theme];
  const todayKey = getLocalDateKey(0);
  const todayLearned = studyLogs[todayKey]?.learned ?? 0;

  const recentDays = useMemo(() => buildRecentDays(studyLogs, 7), [studyLogs]);
  const heatmap = useMemo(() => buildHeatmap(studyLogs, 10), [studyLogs]);
  const mastery = useMemo(() => getMasterySummary(words, wordStatus), [words, wordStatus]);
  const summary = useMemo(() => getOverallSummary(studyLogs), [studyLogs]);
  const streak = useMemo(() => getStreak(studyLogs), [studyLogs]);

  const accuracy =
    summary.quizTotal > 0
      ? Math.round((summary.quizCorrect / summary.quizTotal) * 100)
      : null;

  const handleCelebrate = () => {
    confetti({
      particleCount: 90,
      spread: 78,
      startVelocity: 40,
      origin: { y: 0.35 },
      scalar: 0.9,
    });
    playSound('success');
    triggerVibrate([18, 40, 18]);
  };

  return (
    <div className="space-y-4 px-4 pb-2 pt-5">
      <header className="flex items-center gap-3 px-1">
        <span
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm ${accent.gradient}`}
        >
          <BarChart3 className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
            统计与设置
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {formatMonthDay(new Date())} · 坚持记录每一天的小进步
          </p>
        </div>
      </header>

      <OverviewCard
        theme={theme}
        todayLearned={todayLearned}
        dailyGoal={settings.dailyGoal}
        streak={streak}
        totalLearned={summary.totalLearned}
        accuracy={accuracy}
        onCelebrate={handleCelebrate}
      />

      <TrendChart theme={theme} days={recentDays} />

      <StudyHeatmap
        theme={theme}
        cells={heatmap.cells}
        todayKey={todayKey}
        activeDays={summary.activeDays}
      />

      <MasteryCard
        theme={theme}
        mastery={mastery}
        favoriteCount={favorites.length}
        wrongCount={wrongWords.length}
      />

      <SettingsPanel
        theme={theme}
        dailyGoal={settings.dailyGoal}
        sound={settings.sound}
        vibrate={settings.vibrate}
        todayLearned={todayLearned}
      />
    </div>
  );
}
