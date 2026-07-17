import { useState } from "react";
import { EmotionInput, type EmotionValue } from "./EmotionInput";

interface Props {
  onClose: () => void;
  onSubmit: (data: { felt: string; reframed: string } & EmotionValue) => void;
}

export function ReframeSheet({ onClose, onSubmit }: Props) {
  const [felt, setFelt] = useState("");
  const [reframed, setReframed] = useState("");
  const [emotion, setEmotion] = useState<EmotionValue>({});

  const canSubmit = felt.trim() !== "" || reframed.trim() !== "";

  function submit() {
    onSubmit({ felt, reframed, ...emotion });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-deep-950/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-3xl bg-gradient-to-b from-deep-800 to-deep-900
                   border-t border-foam-100/10 px-6 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]
                   max-h-[85vh] overflow-y-auto animate-[slideUp_0.25s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-foam-100/20" />
        <h2 className="text-center text-xl">思ったことを、今書き留める</h2>

        <div className="mt-5">
          <p className="mb-2 text-sm text-foam-200/70">感じたこと</p>
          <textarea
            autoFocus
            value={felt}
            onChange={(e) => setFelt(e.target.value)}
            rows={3}
            placeholder="浮かんだ気持ちや反応を、そのまま…"
            className="w-full rounded-xl border border-foam-100/10 bg-deep-950/40 p-3 text-sm
                       text-foam-100 placeholder:text-foam-200/30 focus:outline-none focus:ring-1 focus:ring-mist-300/40"
          />
        </div>

        <div className="mt-4">
          <p className="mb-2 text-sm text-foam-200/70">捉え直し</p>
          <textarea
            value={reframed}
            onChange={(e) => setReframed(e.target.value)}
            rows={3}
            placeholder="軽く、遊びのように、書き換えるなら…"
            className="w-full rounded-xl border border-foam-100/10 bg-deep-950/40 p-3 text-sm
                       text-foam-100 placeholder:text-foam-200/30 focus:outline-none focus:ring-1 focus:ring-mist-300/40"
          />
        </div>

        <EmotionInput value={emotion} onChange={setEmotion} />

        <button
          onClick={submit}
          disabled={!canSubmit}
          className="mt-6 w-full rounded-2xl bg-mist-300/20 py-3 text-foam-100 active:scale-[0.98]
                     transition-transform disabled:opacity-30"
        >
          残す
        </button>
      </div>
    </div>
  );
}
