import { useState } from "react";
import type { Habit } from "../types";
import { HABIT_COLOR_CLASSES } from "../theme/calm";

interface Props {
  habit: Habit;
  /** 今日この輪を通った回数。評価のためでなく、ただの温かい印。 */
  passedToday: number;
  onTap: () => void;
  onRename: (name: string) => void;
}

export function LinkStone({ habit, passedToday, onTap, onRename }: Props) {
  const colors = HABIT_COLOR_CLASSES[habit.color] ?? HABIT_COLOR_CLASSES.foam;
  const glowing = passedToday > 0;
  const [renaming, setRenaming] = useState(false);
  const [value, setValue] = useState(habit.name);

  function commit() {
    const trimmed = value.trim();
    if (trimmed && trimmed !== habit.name) onRename(trimmed);
    setRenaming(false);
  }

  return (
    <div className="flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left">
      <button
        onClick={onTap}
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl
          ring-1 transition-shadow active:scale-[0.95]
          ${colors.bg} ${colors.ring}
          ${glowing ? "shadow-[0_0_22px_var(--tw-shadow-color)] shadow-sun-200/30" : ""}`}
      >
        {habit.emoji}
      </button>

      {renaming ? (
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className="flex-1 border-b border-foam-100/20 bg-transparent text-base text-foam-100 focus:outline-none"
        />
      ) : (
        <button
          onClick={() => {
            setValue(habit.name);
            setRenaming(true);
          }}
          className={`flex-1 text-left text-base ${colors.text}`}
        >
          {habit.name}
        </button>
      )}
    </div>
  );
}
