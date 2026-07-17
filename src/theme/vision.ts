// アプリを開くたびに繰り返し目に入ることで、意識の奥に静かに刷り込まれていくための言葉。
// タスクではなく、方向を思い出すための一言。達成も評価もしない。

export const CORE_MANTRA = "海になる。";
export const CORE_SUBLINE = "宇宙と、ひとつ。安心のまま、今日を遊ぶ。";

const VISION_LINES = [
  "今日も、海のままでいる。",
  "何をしても、遊びでいい。",
  "すでに満ちている。それを思い出すだけ。",
  "宇宙と、ひとつ。",
  "安心の中から、今日を始める。",
  "力を抜くほど、近づく。",
  "頑張らなくていい。ただ、味わう。",
  "今日の一手は、深呼吸から。",
  "静けさは、もうここにある。",
  "遊ぶように、生きる。",
];

/** その日ごとに、同じ一言が一日じゅう変わらず出るように（日付から決定的に選ぶ）。 */
export function dailyVisionLine(at: number = Date.now()): string {
  const d = new Date(at);
  const start = new Date(d.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((d.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
  return VISION_LINES[dayOfYear % VISION_LINES.length];
}
