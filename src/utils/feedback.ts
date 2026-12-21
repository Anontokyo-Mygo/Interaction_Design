import { useWordStore } from '../store/useWordStore';
import type { SoundType } from '../types';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // 忽略自动播放策略导致的恢复失败
    });
  }
  return sharedAudioCtx;
}

/**
 * 语音朗读英文单词或例句（自动遵循 settings.sound 开关）
 */
export function speakWord(
  text: string,
  options?: { lang?: string; rate?: number; ignoreSetting?: boolean },
): boolean {
  const { sound } = useWordStore.getState().settings;
  if (!options?.ignoreSetting && !sound) return false;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;

  const trimmed = text.trim();
  if (!trimmed) return false;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = options?.lang ?? 'en-US';
    utterance.rate = options?.rate ?? 0.95;

    const voices = synth.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith((options?.lang ?? 'en-US').toLowerCase()),
    );
    if (matched) {
      utterance.voice = matched;
    }

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

/**
 * 使用 Web Audio API 合成轻量交互音效（自动遵循 settings.sound 开关）
 */
export function playSound(type: SoundType): void {
  const { sound } = useWordStore.getState().settings;
  if (!sound) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    if (type === 'success') {
      // 清脆上升双音 (C5 -> G5)
      const notes = [523.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.08 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.22);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.24);
      });
      return;
    }

    if (type === 'error') {
      // 柔和低沉提示音 (240Hz -> 170Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.18);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    if (type === 'flip') {
      // 卡片翻转短促清脆滑音
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.065);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  } catch {
    // 忽略浏览器音频上下文异常
  }
}

/**
 * 移动端触觉震动反馈（自动遵循 settings.vibrate 开关）
 */
export function triggerVibrate(ms: number | number[] = 18): void {
  const { vibrate } = useWordStore.getState().settings;
  if (!vibrate) return;

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(ms);
    } catch {
      // 忽略不支持震动的环境
    }
  }
}
