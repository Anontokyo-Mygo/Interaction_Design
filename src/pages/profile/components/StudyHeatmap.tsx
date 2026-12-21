import { useState } from 'react';
import { CalendarRange } from 'lucide-react';
import type { ThemeMode } from '../../../types';
import { ACCENTS } from '../theme';
import {
  formatMonthDay,
  formatWeekday,
  getHeatLevel,
  type HeatmapCell,
} from '../utils/stats';

interface StudyHeatmapProps {
  theme: ThemeMode;
  cells: HeatmapCell[];
  todayKey: string;
  activeDays: number;
}

const WEEKDAY_LABELS = ['一', '', '三', '', '五', '', '日'];
const CELL_SIZE = 'h-[22px] w-[22px]';

export default function StudyHeatmap({
  theme,
  cells,
  todayKey,
  activeDays,
}: StudyHeatmapProps) {
  const accent = ACCENTS[theme];
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const selected =
    cells.find((cell) => cell.inRange && cell.key === selectedKey) ??
    cells.find((cell) => cell.inRange && cell.key === todayKey);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${accent.softBg} ${accent.text}`}
          >
            <CalendarRange className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">学习热力图</h2>
        </div>
        <span className="text-[11px] text-slate-400">近 10 周 · 打卡 {activeDays} 天</span>
      </div>

      <div className="no-scrollbar mt-4 overflow-x-auto pb-1">
        <div className="flex gap-1.5">
          <div className="grid shrink-0 grid-flow-col grid-rows-7 gap-1">
            {WEEKDAY_LABELS.map((label, index) => (
              <div
                key={index}
                className={`flex ${CELL_SIZE} items-center justify-end text-[9px] leading-none text-slate-400 dark:text-slate-500`}
              >
                {label}
              </div>
            ))}
          </div>

          <div className="grid shrink-0 grid-flow-col grid-rows-7 gap-1">
            {cells.map((cell) => {
              if (!cell.inRange) {
                return (
                  <div
                    key={cell.key}
                    aria-hidden="true"
                    className={`${CELL_SIZE} rounded-[5px]`}
                  />
                );
              }

              const level = getHeatLevel(cell.learned);
              const isSelected = cell.key === selected?.key;
              const detail = `${formatMonthDay(cell.date)} ${formatWeekday(cell.date)}：背词 ${
                cell.learned
              } 词${cell.quizTotal > 0 ? `，测验 ${cell.quizCorrect}/${cell.quizTotal}` : ''}`;

              return (
                <button
                  key={cell.key}
                  type="button"
                  title={detail}
                  aria-label={detail}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedKey(cell.key)}
                  className={`${CELL_SIZE} rounded-[5px] transition active:scale-90 ${accent.heat[level]} ${
                    isSelected
                      ? `ring-2 ring-offset-1 ring-offset-white dark:ring-offset-slate-800 ${accent.selectedRing}`
                      : ''
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {selected && (
        <div className="mt-3 flex min-h-[52px] items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-900/70">
          <div>
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {selected.key === todayKey ? '今天' : formatWeekday(selected.date)}
              <span className="ml-1.5 font-normal text-slate-400">
                {formatMonthDay(selected.date)}
              </span>
            </div>
            {selected.learned === 0 && selected.quizTotal === 0 ? (
              <div className="mt-0.5 text-[11px] text-slate-400">这一天还没有学习记录</div>
            ) : (
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">
                  背词{' '}
                  <span className={`font-semibold ${accent.text}`}>{selected.learned}</span> 词
                </span>
                {selected.quizTotal > 0 && (
                  <span className="text-slate-500 dark:text-slate-400">
                    测验{' '}
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {selected.quizCorrect}/{selected.quizTotal}
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>
          <span className="text-[10px] text-slate-300 dark:text-slate-600">点格子查看</span>
        </div>
      )}

      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-slate-400">
        <span>少</span>
        {accent.heat.map((className, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`${CELL_SIZE} block rounded-[5px] ${className}`}
          />
        ))}
        <span>多</span>
      </div>
    </section>
  );
}
