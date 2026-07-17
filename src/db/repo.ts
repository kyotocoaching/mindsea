import { db } from "./schema";
import type { Chain, Habit, Log, WeeklyReflection } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

// ---- 輪（Habit） ----

export async function listHabits(): Promise<Habit[]> {
  const all = await db.habits.orderBy("createdAt").toArray();
  return all.filter((h) => !h.archived);
}

export async function createHabit(input: Omit<Habit, "id" | "createdAt" | "archived">): Promise<number> {
  return db.habits.add({ ...input, createdAt: Date.now(), archived: false });
}

export async function archiveHabit(id: number): Promise<void> {
  await db.habits.update(id, { archived: true });
}

export async function renameHabit(id: number, name: string): Promise<void> {
  await db.habits.update(id, { name });
}

/** ある輪だけの、過去の記録を新しい方から順に。読み返して"進んでる"を感じるためのもの。 */
export async function listLogsForHabit(habitId: number): Promise<Log[]> {
  const logs = await db.logs.where("habitId").equals(habitId).sortBy("at");
  return logs.reverse();
}

// ---- 鎖（Chain） ----

export async function listChains(): Promise<Chain[]> {
  return db.chains.orderBy("createdAt").toArray();
}

export async function createChain(name: string, habitIds: number[] = []): Promise<number> {
  return db.chains.add({ name, habitIds, createdAt: Date.now() });
}

/** 鎖の末尾に輪を"ついで"でつなげる */
export async function appendHabitToChain(chainId: number, habitId: number): Promise<void> {
  const chain = await db.chains.get(chainId);
  if (!chain) return;
  if (chain.habitIds.includes(habitId)) return;
  await db.chains.update(chainId, { habitIds: [...chain.habitIds, habitId] });
}

/** 輪の並び順を、自由に組み替えた通りに保存する */
export async function reorderChainHabits(chainId: number, habitIds: number[]): Promise<void> {
  await db.chains.update(chainId, { habitIds });
}

export async function renameChain(chainId: number, name: string): Promise<void> {
  await db.chains.update(chainId, { name });
}

// ---- 設定（今どの流れを使っているか） ----

export async function getActiveChainId(): Promise<number | null> {
  const row = await db.settings.get("singleton");
  return row?.activeChainId ?? null;
}

export async function setActiveChainId(chainId: number): Promise<void> {
  await db.settings.put({ id: "singleton", activeChainId: chainId });
}

// ---- 一滴（Log） ----

export async function addLog(input: Omit<Log, "id" | "at">): Promise<number> {
  return db.logs.add({ ...input, at: Date.now() });
}

/**
 * 「感じたこと」と「捉え直し」を2つに分けて書き、1つの記録として残す。
 * 何度でも、思い立った時に新しく積み上がっていく（トグルではない）。
 */
export async function addReframeEntry(
  felt: string,
  reframed: string,
  emotion: { emotionType?: string; intensity?: number } = {},
): Promise<number> {
  const parts: string[] = [];
  if (felt.trim()) parts.push(`感じたこと: ${felt.trim()}`);
  if (reframed.trim()) parts.push(`捉え直し: ${reframed.trim()}`);
  return addLog({
    note: parts.join("\n") || undefined,
    emotionType: emotion.emotionType,
    intensity: emotion.intensity,
  });
}

/** 今日すでに通っていれば取り消し、まだなら通ったことにする。もう一度タップして消せる、単純な状態。 */
export async function toggleHabitToday(habitId: number, chainId: number): Promise<void> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const todays = await db.logs
    .where("at")
    .aboveOrEqual(start.getTime())
    .filter((l) => l.habitId === habitId && l.chainId === chainId)
    .toArray();

  if (todays.length > 0) {
    await db.logs.bulkDelete(todays.map((l) => l.id));
  } else {
    await addLog({ habitId, chainId });
  }
}

export async function listRecentLogs(limit = 50): Promise<Log[]> {
  return db.logs.orderBy("at").reverse().limit(limit).toArray();
}

export async function listLogsForDay(dateMs: number): Promise<Log[]> {
  const start = new Date(dateMs);
  start.setHours(0, 0, 0, 0);
  const end = start.getTime() + DAY_MS;
  return db.logs.where("at").between(start.getTime(), end, true, false).toArray();
}

/**
 * 「今日のまとめ」を保存する。タップ自体には何も書かせず、後からまとめて
 * 輪ごとの一言（その日いちばん新しいチェックに書き足す）と、全体の気持ちを残せるようにする。
 */
export async function saveDaySummary(
  habitNotes: Array<{ habitId: number; note: string }>,
  overall: { note?: string; emoji?: string; emotionType?: string; intensity?: number },
): Promise<void> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const todayLogs = await db.logs.where("at").aboveOrEqual(start.getTime()).toArray();

  for (const { habitId, note } of habitNotes) {
    if (!note.trim()) continue;
    const forHabit = todayLogs.filter((l) => l.habitId === habitId);
    if (forHabit.length === 0) continue;
    const latest = forHabit.reduce((a, b) => (b.at > a.at ? b : a));
    await db.logs.update(latest.id, { note: note.trim() });
  }

  if (overall.note?.trim() || overall.emoji || overall.intensity != null) {
    await addLog({
      note: overall.note?.trim() || undefined,
      emoji: overall.emoji,
      emotionType: overall.emotionType,
      intensity: overall.intensity,
    });
  }
}

/**
 * 過去の日（あるいは今日）のことを、あとから書き足す。「過去の記録」を作るためのもの。
 * 通ったことにする輪は、その場でチェックした時と同じ形の一滴として、その日付のまま残る。
 *
 * 今日の日付が渡された場合は、正午に丸めず「今」の時刻をそのまま使う。
 * これにより、思い立つたびに何度も書き留めても、時系列順に正しく並ぶ。
 */
export async function addBackdatedEntries(
  dateMs: number,
  habitEntries: Array<{ habitId: number; note?: string }>,
  overall: { note?: string; emoji?: string; emotionType?: string; intensity?: number },
): Promise<void> {
  const now = new Date();
  const target = new Date(dateMs);
  const isToday = target.toDateString() === now.toDateString();
  let at: number;
  if (isToday) {
    at = now.getTime();
  } else {
    target.setHours(12, 0, 0, 0);
    at = target.getTime();
  }

  for (const { habitId, note } of habitEntries) {
    await db.logs.add({ habitId, at, note: note?.trim() || undefined });
  }
  if (overall.note?.trim() || overall.emoji || overall.intensity != null) {
    await db.logs.add({
      note: overall.note?.trim() || undefined,
      emoji: overall.emoji,
      emotionType: overall.emotionType,
      intensity: overall.intensity,
      at,
    });
  }
}

// ---- 週の振り返り ----

export async function addWeeklyReflection(weekKey: string, note: string): Promise<number> {
  return db.weeklyReflections.add({ weekKey, note, at: Date.now() });
}

export async function listWeeklyReflections(): Promise<WeeklyReflection[]> {
  return db.weeklyReflections.orderBy("at").reverse().toArray();
}

// ---- 感情の波 ----

export interface EmotionPoint {
  id: number;
  at: number;
  intensity: number;
  emotionType?: string;
}

/**
 * 感情の強さを入力した瞬間そのものを、1つの波の点として時系列に並べる。
 * 日ごとに平均・合計はしない——入力したタイミングそのままが、波になる。
 */
export async function listEmotionPoints(windowDays = 30): Promise<EmotionPoint[]> {
  const start = Date.now() - windowDays * DAY_MS;
  const logs = await db.logs.where("at").aboveOrEqual(start).toArray();
  return logs
    .filter((l): l is Log & { intensity: number } => l.intensity != null)
    .map((l) => ({ id: l.id, at: l.at, intensity: l.intensity, emotionType: l.emotionType }))
    .sort((a, b) => a.at - b.at);
}

/**
 * 一番はじめて感情を記録した時刻。表示の窓（何日分を見せるか）を、
 * 記録し始めてからの経過日数に合わせて広げていくために使う
 * （最初は近くから、日が経つにつれて全体が見えるように）。
 */
export async function getFirstEmotionAt(): Promise<number | null> {
  const logs = await db.logs.toArray();
  const withIntensity = logs.filter((l) => l.intensity != null);
  if (withIntensity.length === 0) return null;
  return Math.min(...withIntensity.map((l) => l.at));
}

// ---- 初期シード ----

export async function seedIfEmpty(): Promise<void> {
  // count確認とinsertの間に別タブ/別リロードが割り込むと二重にシードされてしまうため、
  // 一つのトランザクションに収めてブラウザ側に排他制御させる。
  await db.transaction("rw", db.habits, db.chains, db.settings, async () => {
    const count = await db.habits.count();
    if (count > 0) return;

    const seedHabits: Array<Omit<Habit, "id" | "createdAt" | "archived">> = [
      { name: "1000m泳ぐ", emoji: "🏊", color: "mist" },
      { name: "ジム", emoji: "💪", color: "deep" },
      { name: "帰りに買い物", emoji: "🛒", color: "foam" },
      { name: "弁当の仕込み", emoji: "🍱", color: "sun" },
      { name: "温泉", emoji: "♨️", color: "sun" },
      { name: "呼吸・瞑想", emoji: "🌬️", color: "foam" },
      { name: "ジャーナリング", emoji: "📝", color: "mist" },
      { name: "プロテイン", emoji: "🥤", color: "deep" },
      { name: "読書", emoji: "📖", color: "foam" },
      { name: "発信する", emoji: "🌊", color: "mist" },
      { name: "カウンセリング", emoji: "🕊️", color: "sun" },
    ];

    const ids: number[] = [];
    for (const h of seedHabits) {
      ids.push(await createHabit(h));
    }

    // 時間帯とは無関係な、いつもの流れ（泳ぐ→ジム→買い物→弁当仕込み）
    const chainId = await createChain("いつもの流れ", ids.slice(0, 4));
    await setActiveChainId(chainId);
  });
}

/**
 * 過去のレースコンディションで二重に作られてしまった輪を一本化する。
 * 同じ名前の輪は、一番古いものを残して、鎖・ログの参照をそちらへ付け替え、
 * 余分な輪だけを消す（記録そのものは失わない）。
 */
export async function dedupeHabitsByName(): Promise<void> {
  await db.transaction("rw", db.habits, db.chains, db.logs, async () => {
    const all = await db.habits.orderBy("createdAt").toArray();
    const canonicalByName = new Map<string, Habit>();
    const remap = new Map<number, number>();

    for (const h of all) {
      const key = h.name.trim();
      const canonical = canonicalByName.get(key);
      if (!canonical) {
        canonicalByName.set(key, h);
      } else {
        remap.set(h.id, canonical.id);
      }
    }
    if (remap.size === 0) return;

    const chains = await db.chains.toArray();
    for (const chain of chains) {
      const mapped = chain.habitIds.map((id) => remap.get(id) ?? id);
      const deduped = [...new Set(mapped)];
      const changed = deduped.length !== chain.habitIds.length || mapped.some((id, i) => id !== chain.habitIds[i]);
      if (changed) await db.chains.update(chain.id, { habitIds: deduped });
    }

    for (const [duplicateId, canonicalId] of remap) {
      await db.logs.where("habitId").equals(duplicateId).modify({ habitId: canonicalId });
    }

    await db.habits.bulkDelete([...remap.keys()]);
  });
}
