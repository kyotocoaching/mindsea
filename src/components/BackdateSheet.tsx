import { useState } from "react";
import type { Habit } from "../types";
import { QUICK_EMOJIS } from "../theme/calm";
import { EmotionInput, type EmotionValue } from "./EmotionInput";

interface Props {
  dateLabel: string;
  habits: Habit[];
  onClose: () => void;
  onSubmit: (
    habitEntries: Array<{ habitId: number; note?: string }>,
    overall: { note?: string; emoji?: string } & EmotionValue,
  ) => void;
}

export function BackdateSheet({ dateLabel, habits, onClose, onSubmit }: Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [overallNote, setOverallNote] = useState("");
  const [overallEmoji, setOverallEmoji] = useState<string | undefined>(undefined);
  const [emotion, setEmotion] = useState<EmotionValue>({});

  function toggle(habitId: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(habitId)) next.delete(habitId);
      else next.add(habitId);
      return next;
    });
  }

  function submit() {
    const habitEntries = [...selected].map((habitId) => ({ habitId, note: notes[habitId]?.trim() || undefined }));
    onSubmit(habitEntries, { note: overallNote.trim() || undefined, emoji: overallEmoji, ...emotion });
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
        <h2 className="text-center text-xl">{dateLabel}のこと</h2>

        <p className="mt-5 mb-2 text-sm text-foam-200/70">その日、通った輪があれば</p>
        <div className="flex flex-wrap gap-2">
          {habits.map((h) => (
            <button
              key={h.id}
              onClick={() => toggle(h.id)}
              className={`rounded-full px-3 py-1.5 text-sm ${
                selected.has(h.id) ? "bg-mist-300/20 text-foam-100" : "bg-foam-100/5 text-foam-200/50"
              }`}
            >
              {h.emoji} {h.name}
            </button>
          ))}
        </div>

        {selected.size > 0 && (
          <div className="mt-4 flex flex-col gap-2">
            {[...selected].map((habitId) => {
              const habit = habits.find((h) => h.id === habitId);
              if (!habit) return null;
              return (
                <div key={habitId} className="flex items-center gap-3">
                  <span className="w-8 shrink-0 text-center text-xl">{habit.emoji}</span>
                  <input
                    value={notes[habitId] ?? ""}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [habitId]: e.target.value }))}
                    placeholder={`${habit.name}のこと`}
                    className="flex-1 rounded-lg border border-foam-100/10 bg-deep-950/40 px-3 py-2 text-sm
                               text-foam-100 placeholder:text-foam-200/30 focus:outline-none focus:ring-1 focus:ring-mist-300/40"
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 border-t border-foam-100/10 pt-5">
          <p className="mb-2 text-sm text-foam-200/70">全体として、その日はどんな一日だった？</p>
          <div className="mb-3 flex gap-2">
            {QUICK_EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setOverallEmoji(overallEmoji === e ? undefined : e)}
                className={`rounded-full p-2 text-xl transition-transform ${
                  overallEmoji === e ? "scale-110 bg-foam-100/15" : "opacity-60"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          <textarea
            value={overallNote}
            onChange={(e) => setOverallNote(e.target.value)}
            placeholder="思い出せる範囲で…"
            rows={4}
            className="w-full rounded-xl border border-foam-100/10 bg-deep-950/40 p-3
                       text-sm text-foam-100 placeholder:text-foam-200/30 focus:outline-none
                       focus:ring-1 focus:ring-mist-300/40"
          />

          <EmotionInput value={emotion} onChange={setEmotion} />
        </div>

        <button
          onClick={submit}
          className="mt-6 w-full rounded-2xl bg-mist-300/20 py-3 text-foam-100 active:scale-[0.98] transition-transform"
        >
          残す
        </button>
      </div>
    </div>
  );
}
