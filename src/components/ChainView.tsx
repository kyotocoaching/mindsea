import { Fragment, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { Chain, Habit, Log } from "../types";
import { LinkStone } from "./LinkStone";

interface Props {
  chain: Chain;
  habits: Habit[];
  todayLogs: Log[];
  onTapHabit: (habit: Habit) => void;
  onRenameHabit: (habitId: number, name: string) => void;
  onAppendExisting: (habitId: number) => void;
  onCreateAndAppend: (name: string, emoji: string) => void;
  onReorder: (habitIds: number[]) => void;
}

export function ChainView({
  chain,
  habits,
  todayLogs,
  onTapHabit,
  onRenameHabit,
  onAppendExisting,
  onCreateAndAppend,
  onReorder,
}: Props) {
  const [picking, setPicking] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("🌿");

  // 並び順はドラッグ中だけローカルで先行させ、離した時に確定して保存する
  const [order, setOrder] = useState<number[]>(chain.habitIds);
  const isDraggingRef = useRef(false);
  useEffect(() => {
    if (!isDraggingRef.current) setOrder(chain.habitIds);
  }, [chain.habitIds]);

  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef(0);
  const rowHeightRef = useRef(76);
  const firstRowRef = useRef<HTMLDivElement | null>(null);

  const chainHabits = order.map((id) => habits.find((h) => h.id === id)).filter((h): h is Habit => !!h);
  const unusedHabits = habits.filter((h) => !chain.habitIds.includes(h.id));

  function countToday(habitId: number) {
    return todayLogs.filter((l) => l.habitId === habitId && l.chainId === chain.id).length;
  }

  function handlePointerDown(e: ReactPointerEvent, habitId: number) {
    if (firstRowRef.current) rowHeightRef.current = firstRowRef.current.offsetHeight;
    isDraggingRef.current = true;
    setDraggingId(habitId);
    setDragY(0);
    startYRef.current = e.clientY;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: ReactPointerEvent) {
    if (draggingId == null) return;
    const rowHeight = rowHeightRef.current || 76;
    const delta = e.clientY - startYRef.current;
    setDragY(delta);

    if (Math.abs(delta) >= rowHeight) {
      const steps = Math.trunc(delta / rowHeight);
      setOrder((prev) => {
        const idx = prev.indexOf(draggingId);
        if (idx === -1) return prev;
        const newIdx = Math.min(Math.max(idx + steps, 0), prev.length - 1);
        if (newIdx === idx) return prev;
        const next = [...prev];
        next.splice(idx, 1);
        next.splice(newIdx, 0, draggingId);
        return next;
      });
      startYRef.current += steps * rowHeight;
      setDragY(delta - steps * rowHeight);
    }
  }

  function handlePointerUp() {
    if (draggingId == null) return;
    isDraggingRef.current = false;
    setDraggingId(null);
    setDragY(0);
    onReorder(order);
  }

  return (
    <section className="mb-8">
      <div className="flex flex-col">
        {chainHabits.map((habit, index) => (
          <Fragment key={habit.id}>
            <div
              ref={index === 0 ? firstRowRef : undefined}
              className="flex items-center"
              style={
                draggingId === habit.id
                  ? { transform: `translateY(${dragY}px)`, zIndex: 10, position: "relative" }
                  : undefined
              }
            >
              <div className={`flex-1 ${draggingId === habit.id ? "opacity-90" : ""}`}>
                <LinkStone
                  habit={habit}
                  passedToday={countToday(habit.id)}
                  onTap={() => onTapHabit(habit)}
                  onRename={(name) => onRenameHabit(habit.id, name)}
                />
              </div>
              <button
                onPointerDown={(e) => handlePointerDown(e, habit.id)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ touchAction: "none" }}
                className="select-none px-3 py-4 text-lg text-foam-200/30"
              >
                ≡
              </button>
            </div>

            {/* 石と石の間の細い連結線。アイコンと同じ列幅(pl-4 + w-14)に揃えて描くので、
                画面幅に関わらずアイコンの真下に来る。 */}
            {index < chainHabits.length - 1 && (
              <div className="pl-4">
                <div className="flex w-14 justify-center">
                  <div className="h-2 w-px bg-gradient-to-b from-mist-300/30 to-mist-300/10" />
                </div>
              </div>
            )}
          </Fragment>
        ))}
      </div>

      {!picking ? (
        <button
          onClick={() => setPicking(true)}
          className="mt-1 ml-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-foam-200/50"
        >
          <span className="text-lg leading-none">+</span> 輪をつなげる
        </button>
      ) : (
        <div className="mt-2 rounded-2xl border border-foam-100/10 bg-deep-900/40 p-4">
          {unusedHabits.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {unusedHabits.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    onAppendExisting(h.id);
                    setPicking(false);
                  }}
                  className="rounded-full bg-foam-100/10 px-3 py-1.5 text-sm text-foam-100"
                >
                  {h.emoji} {h.name}
                </button>
              ))}
            </div>
          )}

          <p className="mb-2 text-xs text-foam-200/50">新しい輪を作ってつなげる</p>
          <div className="flex gap-2">
            <input
              value={newEmoji}
              onChange={(e) => setNewEmoji(e.target.value)}
              maxLength={2}
              className="w-12 rounded-lg border border-foam-100/10 bg-deep-950/40 px-2 py-2 text-center text-lg"
            />
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="輪の名前（例: プロテインを飲む）"
              className="flex-1 rounded-lg border border-foam-100/10 bg-deep-950/40 px-3 py-2 text-sm
                         placeholder:text-foam-200/30 focus:outline-none focus:ring-1 focus:ring-mist-300/40"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2 text-sm">
            <button onClick={() => setPicking(false)} className="px-3 py-1.5 text-foam-200/50">
              閉じる
            </button>
            <button
              disabled={!newName.trim()}
              onClick={() => {
                onCreateAndAppend(newName.trim(), newEmoji || "🌿");
                setNewName("");
                setPicking(false);
              }}
              className="rounded-lg bg-mist-300/20 px-3 py-1.5 text-foam-100 disabled:opacity-30"
            >
              つなげる
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
