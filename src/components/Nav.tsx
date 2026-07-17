export type Screen = "flow" | "reflection" | "sea";

const TABS: Array<{ key: Screen; label: string; emoji: string }> = [
  { key: "flow", label: "今日の流れ", emoji: "🌊" },
  { key: "reflection", label: "振り返り", emoji: "🪞" },
  { key: "sea", label: "海", emoji: "🌌" },
];

export function Nav({ screen, onChange }: { screen: Screen; onChange: (s: Screen) => void }) {
  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-30 border-t border-foam-100/10
                 bg-deep-950/80 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-md">
        {TABS.map((tab) => {
          const active = tab.key === screen;
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors
                ${active ? "text-sun-200" : "text-foam-200/50"}`}
            >
              <span className={`text-xl transition-transform ${active ? "scale-110" : ""}`}>{tab.emoji}</span>
              <span className="text-[11px] tracking-wide">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
