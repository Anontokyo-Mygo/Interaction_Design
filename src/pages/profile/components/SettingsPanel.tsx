import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Database,
  Minus,
  Palette,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { ThemeMode } from '../../../types';
import { useWordStore } from '../../../store/useWordStore';
import { playSound, triggerVibrate } from '../../../utils/feedback';
import { ACCENTS } from '../theme';

interface SettingsPanelProps {
  theme: ThemeMode;
  dailyGoal: number;
  sound: boolean;
  vibrate: boolean;
  todayLearned: number;
}

interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  switchOnClass: string;
}

function ToggleSwitch({ checked, onChange, label, switchOnClass }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
        checked ? switchOnClass : 'bg-slate-200 dark:bg-slate-600'
      }`}
    >
      <motion.span
        className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-sm"
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
      />
    </button>
  );
}

const THEME_OPTIONS: { value: ThemeMode; label: string; preview: string }[] = [
  { value: 'indigo', label: '靛蓝', preview: 'from-indigo-500 to-violet-500' },
  { value: 'emerald', label: '翠绿', preview: 'from-emerald-500 to-teal-500' },
  { value: 'dark', label: '暗黑', preview: 'from-slate-700 to-slate-950' },
];

const GOAL_MIN = 5;
const GOAL_MAX = 100;
const GOAL_STEP = 5;
const GOAL_PRESETS = [10, 15, 30, 50];

export default function SettingsPanel({
  theme,
  dailyGoal,
  sound,
  vibrate,
  todayLearned,
}: SettingsPanelProps) {
  const accent = ACCENTS[theme];
  const updateSettings = useWordStore((s) => s.updateSettings);
  const loadDemoData = useWordStore((s) => s.loadDemoData);
  const resetAllData = useWordStore((s) => s.resetAllData);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSelectTheme = (value: ThemeMode) => {
    if (value === theme) return;
    updateSettings({ theme: value });
    playSound('flip');
    triggerVibrate(12);
  };

  const setGoal = (next: number) => {
    const clamped = Math.min(GOAL_MAX, Math.max(GOAL_MIN, next));
    if (clamped === dailyGoal) return;
    updateSettings({ dailyGoal: clamped });
    playSound('flip');
    triggerVibrate(10);
  };

  const handleToggleSound = () => {
    const next = !sound;
    updateSettings({ sound: next });
    if (next) {
      playSound('success');
      triggerVibrate(10);
    } else {
      triggerVibrate(10);
    }
  };

  const handleToggleVibrate = () => {
    const next = !vibrate;
    updateSettings({ vibrate: next });
    if (next) triggerVibrate([16, 30, 16]);
  };

  const handleLoadDemo = () => {
    loadDemoData();
    playSound('success');
    triggerVibrate(16);
    setToast('已加载近 10 天演示数据');
  };

  const handleConfirmReset = () => {
    setConfirmOpen(false);
    resetAllData();
    triggerVibrate(30);
    setToast('已重置全部数据');
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 px-1">
        <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${accent.softBg} ${accent.text}`}>
          <SlidersHorizontal className="h-4 w-4" />
        </span>
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">偏好设置</h2>
      </div>

      {/* 主题外观 */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <div className="mb-3 flex items-center gap-2">
          <Palette className={`h-4 w-4 ${accent.text}`} />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">主题外观</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((option) => {
            const selected = option.value === theme;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => handleSelectTheme(option.value)}
                className={`rounded-xl border-2 p-2 transition active:scale-[0.97] ${
                  selected
                    ? `${accent.selectedBorder} ${accent.softBg}`
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div
                  className={`relative h-9 w-full overflow-hidden rounded-lg bg-gradient-to-br ${option.preview}`}
                >
                  <span className="absolute -right-2 -top-3 h-8 w-8 rounded-full bg-white/25" />
                  <span className="absolute bottom-1 left-2 h-2 w-6 rounded-full bg-white/60" />
                  {selected && (
                    <span className="absolute right-1 top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-white shadow">
                      <Check className="h-3 w-3 text-slate-900" />
                    </span>
                  )}
                </div>
                <div
                  className={`mt-1.5 text-xs font-medium ${
                    selected ? accent.text : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {option.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 每日目标 */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">每日目标</h3>
          <span className="text-[11px] text-slate-400">今日已学 {todayLearned} 词</span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            aria-label="减少每日目标"
            disabled={dailyGoal <= GOAL_MIN}
            onClick={() => setGoal(dailyGoal - GOAL_STEP)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition active:scale-95 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
          >
            <Minus className="h-4 w-4" />
          </button>

          <div className="text-center">
            <div className="flex items-baseline justify-center gap-1">
              <span className={`text-2xl font-bold leading-none ${accent.text}`}>{dailyGoal}</span>
              <span className="text-xs text-slate-400">词 / 天</span>
            </div>
            <div className="mt-1 text-[10px] text-slate-400">
              {todayLearned >= dailyGoal ? '今日目标已完成' : `还差 ${dailyGoal - todayLearned} 词`}
            </div>
          </div>

          <button
            type="button"
            aria-label="增加每日目标"
            disabled={dailyGoal >= GOAL_MAX}
            onClick={() => setGoal(dailyGoal + GOAL_STEP)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition active:scale-95 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {GOAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              aria-pressed={preset === dailyGoal}
              onClick={() => setGoal(preset)}
              className={`rounded-xl py-1.5 text-xs font-medium transition active:scale-[0.97] ${
                preset === dailyGoal
                  ? `${accent.solidBg} text-white`
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700/70 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {preset} 词
            </button>
          ))}
        </div>
      </div>

      {/* 交互反馈 */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <h3 className="mb-1 text-sm font-semibold text-slate-900 dark:text-white">交互反馈</h3>

        <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
          <div className="flex items-center gap-3 py-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Volume2 className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-800 dark:text-slate-100">音效</div>
              <div className="text-[11px] text-slate-400">操作与答题时的提示音</div>
            </div>
            <ToggleSwitch
              checked={sound}
              onChange={handleToggleSound}
              label="音效开关"
              switchOnClass={accent.switchOn}
            />
          </div>

          <div className="flex items-center gap-3 py-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Smartphone className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-800 dark:text-slate-100">震动</div>
              <div className="text-[11px] text-slate-400">移动端操作时的触觉反馈</div>
            </div>
            <ToggleSwitch
              checked={vibrate}
              onChange={handleToggleVibrate}
              label="震动开关"
              switchOnClass={accent.switchOn}
            />
          </div>
        </div>
      </div>

      {/* 数据管理 */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-800/80">
        <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">数据管理</h3>
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleLoadDemo}
            className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-3 text-left transition hover:bg-slate-50 active:scale-[0.98] dark:border-slate-700 dark:hover:bg-slate-700/40"
          >
            <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${accent.softBg} ${accent.text}`}>
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                加载演示数据
              </span>
              <span className="block text-[11px] text-slate-400">
                生成近 10 天学习记录与示例词库状态
              </span>
            </span>
            <Database className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
          </button>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex w-full items-center gap-2.5 rounded-xl border border-rose-200/80 bg-rose-50/60 px-3.5 py-3 text-left transition hover:bg-rose-50 active:scale-[0.98] dark:border-rose-900/60 dark:bg-rose-950/30 dark:hover:bg-rose-950/50"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
              <Trash2 className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-rose-600 dark:text-rose-300">
                重置全部数据
              </span>
              <span className="block text-[11px] text-rose-400/80 dark:text-rose-400/70">
                清空学习进度、错题、收藏与设置
              </span>
            </span>
            <RotateCcw className="h-4 w-4 shrink-0 text-rose-300 dark:text-rose-700" />
          </button>
        </div>
      </div>

      {/* 轻提示 & 重置确认弹窗 */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <AnimatePresence>
              {toast && (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900/90 px-4 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-sm dark:bg-slate-100/95 dark:text-slate-900"
                >
                  {toast}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {confirmOpen && (
                <motion.div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-6 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setConfirmOpen(false)}
                >
                  <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="reset-dialog-title"
                    className="w-full max-w-xs rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-800"
                    initial={{ opacity: 0, scale: 0.92, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 8 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
                      <Trash2 className="h-5 w-5" />
                    </div>
                    <h4
                      id="reset-dialog-title"
                      className="text-center text-base font-semibold text-slate-900 dark:text-white"
                    >
                      重置全部数据？
                    </h4>
                    <p className="mt-1.5 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      学习进度、错题本、收藏与所有设置都将恢复初始状态，操作无法撤销。
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmOpen(false)}
                        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition active:scale-[0.98] dark:border-slate-700 dark:text-slate-300"
                      >
                        取消
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmReset}
                        className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700 active:scale-[0.98] dark:bg-rose-500 dark:hover:bg-rose-600"
                      >
                        确认重置
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </>,
          document.body,
        )}
    </section>
  );
}
