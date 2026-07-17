import { useEffect, useState } from "react";
import { useHabits, useChains, useTodayLogs, useActiveChainId } from "../hooks/useSeaData";
import { ChainView } from "../components/ChainView";
import { ChainSwitcher } from "../components/ChainSwitcher";
import { DaySummarySheet } from "../components/DaySummarySheet";
import { ReframeSheet } from "../components/ReframeSheet";
import {
  addReframeEntry,
  appendHabitToChain,
  createChain,
  createHabit,
  renameChain,
  renameHabit,
  reorderChainHabits,
  saveDaySummary,
  setActiveChainId,
  toggleHabitToday,
} from "../db/repo";
import type { Habit } from "../types";
import { dailyVisionLine } from "../theme/vision";

export function Flow() {
  const habits = useHabits();
  const chains = useChains();
  const todayLogs = useTodayLogs();
  const activeChainId = useActiveChainId();

  const [summarizing, setSummarizing] = useState(false);
  const [catching, setCatching] = useState(false);

  const activeChain = chains?.find((c) => c.id === activeChainId) ?? chains?.[0];

  // 設定が無い・古いままの場合は、静かに最初の流れを既定として拾う
  useEffect(() => {
    if (chains && chains.length > 0 && activeChainId == null) {
      setActiveChainId(chains[0].id);
    }
  }, [chains, activeChainId]);

  if (!habits || !chains || !todayLogs) {
    return (
      <div className="flex h-full items-center justify-center text-foam-200/40">
        <p>静かに、準備しています…</p>
      </div>
    );
  }

  const checkedHabitIds = [...new Set(todayLogs.map((l) => l.habitId).filter((id): id is number => id != null))];
  const checkedHabits = checkedHabitIds.map((id) => habits.find((h) => h.id === id)).filter((h): h is Habit => !!h);

  return (
    <div className="mx-auto max-w-md px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28">
      <header className="mb-4 px-2">
        <h1 className="text-2xl">今日の流れ</h1>
        <p className="mt-1 text-sm text-sun-200/70">{dailyVisionLine()}</p>
      </header>

      {!activeChain ? (
        <p className="px-2 text-sm text-foam-200/50">まだ流れがありません。</p>
      ) : (
        <>
          <ChainSwitcher
            chains={chains}
            activeChain={activeChain}
            onSelect={setActiveChainId}
            onRename={renameChain}
            onCreate={async (name) => {
              const id = await createChain(name);
              await setActiveChainId(id);
            }}
          />

          <ChainView
            chain={activeChain}
            habits={habits}
            todayLogs={todayLogs}
            onTapHabit={(habit) => toggleHabitToday(habit.id, activeChain.id)}
            onRenameHabit={renameHabit}
            onAppendExisting={(habitId) => appendHabitToChain(activeChain.id, habitId)}
            onCreateAndAppend={async (name, emoji) => {
              const id = await createHabit({ name, emoji, color: "foam" });
              await appendHabitToChain(activeChain.id, id);
            }}
            onReorder={(habitIds) => reorderChainHabits(activeChain.id, habitIds)}
          />
        </>
      )}

      <button
        onClick={() => setCatching(true)}
        className="mx-2 mt-4 w-[calc(100%-1rem)] rounded-2xl border border-foam-100/10 bg-deep-900/40 py-3 text-sm text-foam-200/70"
      >
        思ったことを、今書き留める
      </button>

      <button
        onClick={() => setSummarizing(true)}
        className="mx-2 mt-2 w-[calc(100%-1rem)] rounded-2xl border border-foam-100/10 bg-deep-900/40 py-3 text-sm text-foam-200/70"
      >
        今日のまとめを書く
      </button>

      {summarizing && (
        <DaySummarySheet
          checkedHabits={checkedHabits}
          onClose={() => setSummarizing(false)}
          onSubmit={async (habitNotes, overall) => {
            await saveDaySummary(habitNotes, overall);
            setSummarizing(false);
          }}
        />
      )}

      {catching && (
        <ReframeSheet
          onClose={() => setCatching(false)}
          onSubmit={async ({ felt, reframed, emotionType, intensity }) => {
            await addReframeEntry(felt, reframed, { emotionType, intensity });
            setCatching(false);
          }}
        />
      )}
    </div>
  );
}
