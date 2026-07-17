const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

interface Props {
  year: number;
  month: number; // 0-11
  activityDates: Set<string>;
  selectedDateKey: string | null;
  todayKey: string;
  onSelectDate: (dateKey: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

function toKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function Calendar({
  year,
  month,
  activityDates,
  selectedDateKey,
  todayKey,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: Props) {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="rounded-2xl border border-foam-100/10 bg-deep-900/30 p-4">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={onPrevMonth} className="px-2 py-1 text-foam-200/50">
          ‹
        </button>
        <p className="text-sm text-foam-200/70">
          {year}年{month + 1}月
        </p>
        <button onClick={onNextMonth} className="px-2 py-1 text-foam-200/50">
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((w) => (
          <span key={w} className="text-xs text-foam-200/30">
            {w}
          </span>
        ))}
        {cells.map((day, i) => {
          if (day == null) return <span key={`blank-${i}`} />;
          const key = toKey(year, month, day);
          const hasActivity = activityDates.has(key);
          const isSelected = key === selectedDateKey;
          const isToday = key === todayKey;
          return (
            <button
              key={key}
              onClick={() => onSelectDate(key)}
              className={`mx-auto flex h-9 w-9 flex-col items-center justify-center rounded-full text-sm
                ${isSelected ? "bg-mist-300/25 text-foam-100" : isToday ? "text-sun-200" : "text-foam-200/60"}`}
            >
              <span>{day}</span>
              {hasActivity && <span className="-mt-1 h-1 w-1 rounded-full bg-foam-100/50" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
