import { EMOTION_TYPES } from "../theme/calm";

export interface EmotionValue {
  emotionType?: string;
  intensity?: number;
}

interface Props {
  value: EmotionValue;
  onChange: (value: EmotionValue) => void;
}

/** 波の種類（不安・怒りなど）と強さ（1〜10）。どちらも自分で選ぶだけ、AIは解釈しない。 */
export function EmotionInput({ value, onChange }: Props) {
  return (
    <div className="mt-4">
      <p className="mb-2 text-sm text-foam-200/70">今の波は、どんな感じ？（任意）</p>

      <div className="flex flex-wrap gap-2">
        {EMOTION_TYPES.map((type) => (
          <button
            key={type}
            onClick={() =>
              onChange({ ...value, emotionType: value.emotionType === type ? undefined : type })
            }
            className={`rounded-full px-3 py-1.5 text-sm ${
              value.emotionType === type ? "bg-mist-300/20 text-foam-100" : "bg-foam-100/5 text-foam-200/50"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-1">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => onChange({ ...value, intensity: value.intensity === n ? undefined : n })}
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition-transform active:scale-95 ${
              value.intensity === n ? "bg-sun-300/30 text-sun-200" : "bg-foam-100/5 text-foam-200/40"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-foam-200/30">
        <span>小さな凪</span>
        <span>大きな波</span>
      </div>
    </div>
  );
}
