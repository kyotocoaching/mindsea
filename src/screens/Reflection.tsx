import { useMemo, useState } from "react";
import { useAllLogs, useHabits, useLogsForHabit, useWeeklyReflections } from "../hooks/useSeaData";
import { addBackdatedEntries, addWeeklyReflection } from "../db/repo";
import { dateKey, formatDate, weekKeyFor } from "../utils/date";
import { Calendar } from "../components/Calendar";
import { BackdateSheet } from "../components/BackdateSheet";

const DAY_MS = 24 * 60 * 60 * 1000;

export function Reflection() {
  const habits = useHabits();
  const allLogs = useAllLogs();
  const weeklyReflections = useWeeklyReflections();
  const [selectedHabitId, setSelectedHabitId] = useState<number | undefined>(undefined);
  const habitLogs = useLogsForHabit(selectedHabitId);

  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(() => dateKey(Date.now()));
  const [backdating, setBackdating] = useState(false);

  const [weekNote, setWeekNote] = useState("");
  const [weekJustSaved, setWeekJustSaved] = useState(false);
  const [habitBrowserOpen, setHabitBrowserOpen] = useState(false);

  const activityDates = useMemo(() => {
    const set = new Set<string>();
    for (const l of allLogs ?? []) set.add(dateKey(l.at));
    return set;
  }, [allLogs]);

  const todayKey = dateKey(Date.now());
  const selectedDateLogs = useMemo(
    () => (allLogs ?? []).filter((l) => selectedDateKey && dateKey(l.at) === selectedDateKey),
    [allLogs, selectedDateKey],
  );
  const selectedDateMs = selectedDateKey ? new Date(`${selectedDateKey}T12:00:00`).getTime() : null;

  const isFriday = new Date().getDay() === 5;
  const thisWeekKey = weekKeyFor(Date.now());
  const pastWeekDays = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => Date.now() - (6 - i) * DAY_MS);
    return days.map((at) => {
      const key = dateKey(at);
      const dayLogs = (allLogs ?? []).filter((l) => dateKey(l.at) === key);
      const overall = dayLogs.find((l) => l.habitId == null && (l.note || l.emoji));
      return { at, key, hasActivity: dayLogs.length > 0, overall };
    });
  }, [allLogs]);

  return (
    <div className="mx-auto max-w-md px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-28">
      <header className="mb-6 px-2">
        <p className="text-xs tracking-widest text-foam-200/40">REFLECTION</p>
        <h1 className="mt-1 text-2xl">振り返り</h1>
      </header>

      {isFriday && (
        <section className="mb-8">
          <h2 className="mb-3 px-2 text-sm tracking-wide text-foam-200/60">今週の振り返り</h2>
          <div className="rounded-2xl border border-foam-100/10 bg-deep-900/40 p-5">
            <div className="flex flex-col gap-1.5">
              {pastWeekDays.map((d) => (
                <div key={d.key} className="flex items-start gap-3 text-sm">
                  <span className="w-14 shrink-0 text-foam-200/40">{formatDate(d.at)}</span>
                  {d.overall?.note ? (
                    <span className="text-foam-100/80">{d.overall.note}</span>
                  ) : d.hasActivity ? (
                    <span className="text-foam-200/30">通った</span>
                  ) : (
                    <span className="text-foam-200/20">—</span>
                  )}
                </div>
              ))}
            </div>

            {weekJustSaved ? (
              <p className="mt-5 text-center text-sm text-sun-200">そっと、残しました。</p>
            ) : (
              <div className="mt-5 border-t border-foam-100/10 pt-4">
                <p className="mb-2 text-xs text-foam-200/50">この1週間は、どんな週だった？</p>
                <textarea
                  value={weekNote}
                  onChange={(e) => setWeekNote(e.target.value)}
                  rows={3}
                  placeholder="思うままに…"
                  className="w-full rounded-xl border border-foam-100/10 bg-deep-950/40 p-3 text-sm
                             text-foam-100 placeholder:text-foam-200/30 focus:outline-none focus:ring-1 focus:ring-mist-300/40"
                />
                <button
                  disabled={!weekNote.trim()}
                  onClick={async () => {
                    await addWeeklyReflection(thisWeekKey, weekNote.trim());
                    setWeekNote("");
                    setWeekJustSaved(true);
                    setTimeout(() => setWeekJustSaved(false), 2200);
                  }}
                  className="mt-3 w-full rounded-2xl bg-mist-300/20 py-3 text-foam-100 disabled:opacity-30"
                >
                  そっと残す
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {weeklyReflections && weeklyReflections.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 px-2 text-sm tracking-wide text-foam-200/60">これまでの週の振り返り</h2>
          <div className="flex flex-col gap-2">
            {weeklyReflections.map((r) => (
              <div key={r.id} className="rounded-xl border border-foam-100/10 bg-deep-900/30 p-4">
                <p className="text-xs text-foam-200/40">{formatDate(new Date(`${r.weekKey}T12:00:00`).getTime())}の週</p>
                <p className="mt-1 text-sm text-foam-100/80">{r.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 px-2 text-sm tracking-wide text-foam-200/60">カレンダーで見返す</h2>
        <Calendar
          year={calendarDate.getFullYear()}
          month={calendarDate.getMonth()}
          activityDates={activityDates}
          selectedDateKey={selectedDateKey}
          todayKey={todayKey}
          onSelectDate={(key) => setSelectedDateKey(key === selectedDateKey ? null : key)}
          onPrevMonth={() => setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
          onNextMonth={() => setCalendarDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
        />

        {selectedDateKey && selectedDateMs && (
          <div className="mt-3 rounded-2xl border border-foam-100/10 bg-deep-900/30 p-4">
            <p className="mb-3 text-sm text-foam-200/60">
              {formatDate(selectedDateMs)}
              {selectedDateKey === todayKey && "（今日）"}
            </p>

            {selectedDateLogs.length === 0 ? (
              <p className="text-sm text-foam-200/30">まだ何も残っていません。</p>
            ) : (
              <div className="flex flex-col gap-2">
                {selectedDateLogs.map((l) => {
                  const h = habits?.find((hh) => hh.id === l.habitId);
                  return (
                    <div key={l.id} className="rounded-xl bg-deep-950/30 px-3 py-2">
                      <p className="text-sm text-foam-100/80">
                        {h ? `${h.emoji} ${h.name}` : `${l.emoji ?? "🌊"} 一日の記録`}
                      </p>
                      {l.note && <p className="mt-1 whitespace-pre-wrap text-sm text-foam-100/70">{l.note}</p>}
                    </div>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => setBackdating(true)}
              className="mt-3 w-full rounded-xl border border-dashed border-foam-100/15 py-2 text-sm text-foam-200/40"
            >
              この日のことを書く
            </button>
          </div>
        )}
      </section>

      {habits && habits.length > 0 && (
        <section className="mt-8">
          <button
            onClick={() => setHabitBrowserOpen((v) => !v)}
            className="flex w-full items-center justify-between px-2 text-sm tracking-wide text-foam-200/60"
          >
            <span>輪ごとに見返す</span>
            <span className="text-foam-200/30">{habitBrowserOpen ? "︿" : "﹀"}</span>
          </button>

          {habitBrowserOpen && (
            <div className="mt-3">
              <div className="flex flex-wrap gap-2 px-2">
                {habits.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => setSelectedHabitId(selectedHabitId === h.id ? undefined : h.id)}
                    className={`rounded-full px-3 py-1.5 text-sm ${
                      selectedHabitId === h.id ? "bg-mist-300/20 text-foam-100" : "bg-foam-100/5 text-foam-200/50"
                    }`}
                  >
                    {h.emoji} {h.name}
                  </button>
                ))}
              </div>

              {selectedHabitId != null && (
                <div className="mt-3 flex flex-col gap-2">
                  {!habitLogs || habitLogs.length === 0 ? (
                    <p className="px-2 text-sm text-foam-200/40">まだ記録がありません。</p>
                  ) : (
                    habitLogs.map((l) => (
                      <div key={l.id} className="rounded-xl border border-foam-100/10 bg-deep-900/30 px-4 py-3">
                        <p className="text-xs text-foam-200/40">{formatDate(l.at)}</p>
                        {l.note ? (
                          <p className="mt-1 whitespace-pre-wrap text-sm text-foam-100/80">{l.note}</p>
                        ) : (
                          <p className="mt-1 text-sm text-foam-200/20">通った</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {backdating && selectedDateMs && habits && (
        <BackdateSheet
          dateLabel={formatDate(selectedDateMs)}
          habits={habits}
          onClose={() => setBackdating(false)}
          onSubmit={async (habitEntries, overall) => {
            await addBackdatedEntries(selectedDateMs, habitEntries, overall);
            setBackdating(false);
          }}
        />
      )}
    </div>
  );
}
