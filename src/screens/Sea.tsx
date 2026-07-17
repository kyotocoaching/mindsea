import { useEmotionPoints, useFirstEmotionAt } from "../hooks/useSeaData";
import { EmotionWave } from "../components/EmotionWave";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_WAVE_WINDOW_DAYS = 30;

export function Sea() {
  const firstEmotionAt = useFirstEmotionAt();

  // 記録し始めてからの日数に合わせて、見せる範囲を広げていく。
  // はじめは近くから、1ヶ月経つと全体が見えるように（望遠→広角のイメージ）。
  const elapsedDays = firstEmotionAt != null ? (Date.now() - firstEmotionAt) / DAY_MS : 0;
  const waveWindowDays = Math.min(MAX_WAVE_WINDOW_DAYS, Math.max(1, Math.ceil(elapsedDays)));
  const emotionPoints = useEmotionPoints(waveWindowDays);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28">
      <header className="mb-6 w-full px-2 text-center">
        <p className="text-xs tracking-widest text-foam-200/40">THE SEA</p>
        <h1 className="mt-1 text-2xl">海</h1>
      </header>

      <section className="w-full">
        <EmotionWave points={emotionPoints ?? []} windowDays={waveWindowDays} />
        <p className="mt-3 px-2 text-center text-xs text-foam-200/40">
          強く心が動いた時ほど、高い波になる。良い悪いの判定はしない。
          記録しはじめてから{Math.max(1, Math.ceil(elapsedDays))}日目——1ヶ月経つと、全体が見えてくる。
        </p>
      </section>

      <p className="mt-10 max-w-xs text-center text-xs leading-relaxed text-foam-200/30">
        ここには連続記録も達成率もありません。抜けた日を数えることもしません。
        <br />
        溜まった分だけが、静かに残ります。
      </p>
    </div>
  );
}
